import { ComplaintStatus } from "@prisma/client";
import { prisma } from "../config/prisma.js";
import { env } from "../config/env.js";

export async function getOverdueThresholdDays() {
  const setting = await prisma.systemSetting.findUnique({ where: { key: "overdueThresholdDays" } });
  return Number(setting?.value ?? env.OVERDUE_THRESHOLD_DAYS);
}

export async function refreshOverdueComplaints() {
  const thresholdDays = await getOverdueThresholdDays();
  const cutoff = new Date(Date.now() - thresholdDays * 24 * 60 * 60 * 1000);

  await prisma.complaint.updateMany({
    where: { status: { not: ComplaintStatus.RESOLVED }, createdAt: { lt: cutoff } },
    data: { isOverdue: true }
  });

  await prisma.complaint.updateMany({
    where: { OR: [{ status: ComplaintStatus.RESOLVED }, { createdAt: { gte: cutoff } }] },
    data: { isOverdue: false }
  });
}
