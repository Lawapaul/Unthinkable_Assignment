import { ComplaintPriority, ComplaintStatus, Prisma, UserRole } from "@prisma/client";
import { prisma } from "../config/prisma.js";
import { NotFoundError, ValidationError } from "../utils/errors.js";
import { uploadComplaintPhoto } from "./cloudinary.service.js";
import { refreshOverdueComplaints } from "./overdue.service.js";
import { sendComplaintStatusEmail } from "./email.service.js";

const priorityWeight: Record<ComplaintPriority, number> = { LOW: 1, MEDIUM: 2, HIGH: 3 };
const allowedTransitions: Record<ComplaintStatus, ComplaintStatus[]> = {
  OPEN: [ComplaintStatus.IN_PROGRESS],
  IN_PROGRESS: [ComplaintStatus.RESOLVED],
  RESOLVED: []
};

export async function createComplaint(
  residentId: string,
  input: { category: string; description: string },
  file?: Express.Multer.File
) {
  const photo = await uploadComplaintPhoto(file);
  return prisma.$transaction(async (tx) => {
    const complaint = await tx.complaint.create({
      data: {
        residentId,
        category: input.category,
        description: input.description,
        photoUrl: photo?.url,
        photoPublicId: photo?.publicId
      }
    });
    await tx.complaintHistory.create({
      data: {
        complaintId: complaint.id,
        status: ComplaintStatus.OPEN,
        actorId: residentId,
        note: "Complaint created"
      }
    });
    return complaint;
  });
}

export async function listComplaints(params: {
  userId: string;
  role: UserRole;
  query: Record<string, string | number | undefined>;
}) {
  await refreshOverdueComplaints();
  const page = Math.max(Number(params.query.page ?? 1), 1);
  const limit = Math.min(Math.max(Number(params.query.limit ?? 20), 1), 100);
  const where: Prisma.ComplaintWhereInput =
    params.role === "RESIDENT" ? { residentId: params.userId } : {};

  if (params.role === "ADMIN") {
    if (params.query.category) where.category = params.query.category;
    if (params.query.status) where.status = params.query.status as ComplaintStatus;
    if (params.query.priority) where.priority = params.query.priority as ComplaintPriority;
    if (params.query.overdue) where.isOverdue = params.query.overdue === "true";
    if (params.query.dateFrom || params.query.dateTo) {
      where.createdAt = {
        gte: params.query.dateFrom ? new Date(String(params.query.dateFrom)) : undefined,
        lte: params.query.dateTo ? endOfDateFilter(String(params.query.dateTo)) : undefined
      };
    }
  }

  const sortBy = params.query.sortBy as keyof Pick<Prisma.ComplaintOrderByWithRelationInput, "createdAt" | "priority" | "status" | "category"> | undefined;
  const sortOrder = params.query.sortOrder === "desc" ? "desc" : "asc";
  const orderBy: Prisma.ComplaintOrderByWithRelationInput[] =
    params.role === "ADMIN" && sortBy
      ? [{ [sortBy]: sortOrder }, { isOverdue: "desc" }, { createdAt: "asc" }]
      : [{ isOverdue: "desc" }, { createdAt: "asc" }];

  const [total, complaints] = await prisma.$transaction([
    prisma.complaint.count({ where }),
    prisma.complaint.findMany({
      where,
      include: { resident: { select: { id: true, name: true, email: true } } },
      skip: (page - 1) * limit,
      take: limit,
      orderBy
    })
  ]);

  const sorted = sortBy ? complaints : complaints.sort((a, b) => {
    if (a.isOverdue !== b.isOverdue) return Number(b.isOverdue) - Number(a.isOverdue);
    if (a.priority !== b.priority) return priorityWeight[b.priority] - priorityWeight[a.priority];
    return a.createdAt.getTime() - b.createdAt.getTime();
  });

  return { data: sorted, pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } };
}

function endOfDateFilter(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return new Date(value);
  const date = new Date(`${value}T23:59:59.999Z`);
  return date;
}

export async function getComplaintForUser(id: string, userId: string, role: UserRole) {
  await refreshOverdueComplaints();
  const complaint = await prisma.complaint.findFirst({
    where: role === "RESIDENT" ? { id, residentId: userId } : { id },
    include: {
      resident: { select: { id: true, name: true, email: true } },
      history: { include: { actor: { select: { id: true, name: true, role: true } } }, orderBy: { createdAt: "asc" } }
    }
  });
  if (!complaint) throw new NotFoundError("Complaint not found");
  return complaint;
}

export async function updatePriority(id: string, priority: ComplaintPriority) {
  return prisma.complaint.update({ where: { id }, data: { priority } }).catch(() => {
    throw new NotFoundError("Complaint not found");
  });
}

export async function updateStatus(id: string, actorId: string, nextStatus: ComplaintStatus, note?: string) {
  const result = await prisma.$transaction(async (tx) => {
    const complaint = await tx.complaint.findUnique({
      where: { id },
      include: { resident: true }
    });
    if (!complaint) throw new NotFoundError("Complaint not found");
    if (!allowedTransitions[complaint.status].includes(nextStatus)) {
      throw new ValidationError(`Invalid status transition from ${complaint.status} to ${nextStatus}`);
    }

    const updated = await tx.complaint.update({
      where: { id },
      data: {
        status: nextStatus,
        resolvedAt: nextStatus === ComplaintStatus.RESOLVED ? new Date() : null,
        isOverdue: nextStatus === ComplaintStatus.RESOLVED ? false : complaint.isOverdue
      }
    });
    await tx.complaintHistory.create({
      data: {
        complaintId: id,
        previousStatus: complaint.status,
        status: nextStatus,
        actorId,
        note
      }
    });
    const actor = await tx.user.findUniqueOrThrow({ where: { id: actorId } });
    return { previous: complaint, updated, actor };
  });

  await sendComplaintStatusEmail({
    residentEmail: result.previous.resident.email,
    complaintDescription: result.previous.description,
    previousStatus: result.previous.status,
    newStatus: result.updated.status,
    actorName: result.actor.name
  });

  return result.updated;
}
