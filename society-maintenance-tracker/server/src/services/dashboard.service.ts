import { ComplaintStatus } from "@prisma/client";
import { prisma } from "../config/prisma.js";
import { refreshOverdueComplaints } from "./overdue.service.js";

export async function getDashboard() {
  await refreshOverdueComplaints();
  const [totalComplaints, openComplaints, inProgressComplaints, resolvedComplaints, overdueComplaints, byCategory, byStatus, urgentOverdue] =
    await prisma.$transaction([
      prisma.complaint.count(),
      prisma.complaint.count({ where: { status: ComplaintStatus.OPEN } }),
      prisma.complaint.count({ where: { status: ComplaintStatus.IN_PROGRESS } }),
      prisma.complaint.count({ where: { status: ComplaintStatus.RESOLVED } }),
      prisma.complaint.count({ where: { isOverdue: true } }),
      prisma.complaint.groupBy({ by: ["category"], _count: true }),
      prisma.complaint.groupBy({ by: ["status"], _count: true }),
      prisma.complaint.findMany({
        where: { isOverdue: true },
        include: { resident: { select: { name: true } } },
        take: 8,
        orderBy: [{ priority: "desc" }, { createdAt: "asc" }]
      })
    ]);

  return {
    totalComplaints,
    openComplaints,
    inProgressComplaints,
    resolvedComplaints,
    overdueComplaints,
    complaintsByCategory: byCategory.map((item) => ({ category: item.category, count: item._count })),
    complaintsByStatus: byStatus.map((item) => ({ status: item.status, count: item._count })),
    urgentOverdue
  };
}
