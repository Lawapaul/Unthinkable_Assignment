import { prisma } from "../config/prisma.js";
import { NotFoundError } from "../utils/errors.js";
import { sendImportantNoticeEmail } from "./email.service.js";

export async function listNotices() {
  return prisma.notice.findMany({
    include: { createdBy: { select: { id: true, name: true } } },
    orderBy: [{ isImportant: "desc" }, { createdAt: "desc" }]
  });
}

export async function createNotice(adminId: string, input: { title: string; content: string; isImportant: boolean }) {
  const notice = await prisma.notice.create({ data: { ...input, createdById: adminId } });
  if (notice.isImportant) await sendImportantNoticeEmail(notice.title, notice.content);
  return notice;
}

export async function updateNotice(id: string, input: { title: string; content: string; isImportant: boolean }) {
  const before = await prisma.notice.findUnique({ where: { id } });
  if (!before) throw new NotFoundError("Notice not found");
  const notice = await prisma.notice.update({ where: { id }, data: input });
  if (!before.isImportant && notice.isImportant) await sendImportantNoticeEmail(notice.title, notice.content);
  return notice;
}

export async function deleteNotice(id: string) {
  await prisma.notice.delete({ where: { id } }).catch(() => {
    throw new NotFoundError("Notice not found");
  });
}
