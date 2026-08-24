import bcrypt from "bcryptjs";
import { ComplaintPriority, ComplaintStatus, PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const passwordHash = await bcrypt.hash("Admin@123", 12);
  const residentHash = await bcrypt.hash("Resident@123", 12);

  const admin = await prisma.user.upsert({
    where: { email: "admin@society.local" },
    update: {},
    create: { name: "Society Admin", email: "admin@society.local", passwordHash, role: "ADMIN" }
  });

  const residents = await Promise.all(
    ["asha@society.local", "rohan@society.local", "meera@society.local"].map((email, index) =>
      prisma.user.upsert({
        where: { email },
        update: {},
        create: { name: ["Asha Rao", "Rohan Mehta", "Meera Singh"][index], email, passwordHash: residentHash, role: "RESIDENT" }
      })
    )
  );

  await prisma.systemSetting.upsert({
    where: { key: "overdueThresholdDays" },
    update: { value: "3" },
    create: { key: "overdueThresholdDays", value: "3" }
  });

  const samples = [
    { residentId: residents[0].id, category: "Plumbing", description: "Water leakage below the kitchen sink.", priority: ComplaintPriority.HIGH, status: ComplaintStatus.OPEN, daysAgo: 6 },
    { residentId: residents[1].id, category: "Electrical", description: "Corridor light near B-203 is flickering.", priority: ComplaintPriority.MEDIUM, status: ComplaintStatus.IN_PROGRESS, daysAgo: 2 },
    { residentId: residents[2].id, category: "Lift", description: "Lift door sensor is slow in Tower C.", priority: ComplaintPriority.HIGH, status: ComplaintStatus.RESOLVED, daysAgo: 5 }
  ];

  for (const sample of samples) {
    const createdAt = new Date(Date.now() - sample.daysAgo * 24 * 60 * 60 * 1000);
    const complaint = await prisma.complaint.create({
      data: {
        residentId: sample.residentId,
        category: sample.category,
        description: sample.description,
        priority: sample.priority,
        status: sample.status,
        isOverdue: sample.status !== ComplaintStatus.RESOLVED && sample.daysAgo > 3,
        createdAt,
        resolvedAt: sample.status === ComplaintStatus.RESOLVED ? new Date() : null
      }
    });
    await prisma.complaintHistory.create({
      data: { complaintId: complaint.id, status: ComplaintStatus.OPEN, actorId: sample.residentId, note: "Complaint created", createdAt }
    });
    if (sample.status !== ComplaintStatus.OPEN) {
      await prisma.complaintHistory.create({
        data: { complaintId: complaint.id, previousStatus: ComplaintStatus.OPEN, status: sample.status, actorId: admin.id, note: "Seeded status update" }
      });
    }
  }

  await prisma.notice.createMany({
    data: [
      { title: "Water Supply Maintenance", content: "Water supply will be paused on Sunday from 10 AM to 1 PM.", isImportant: true, createdById: admin.id },
      { title: "Parking Sticker Renewal", content: "Please renew parking stickers at the society office.", isImportant: false, createdById: admin.id }
    ]
  });
}

main().finally(async () => prisma.$disconnect());
