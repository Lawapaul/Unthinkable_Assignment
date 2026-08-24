import { Resend } from "resend";
import { prisma } from "../config/prisma.js";
import { env } from "../config/env.js";

const resend = env.RESEND_API_KEY ? new Resend(env.RESEND_API_KEY) : null;

async function sendEmail(to: string | string[], subject: string, html: string) {
  if (!resend) {
    console.info(`[email:disabled] ${subject}`);
    return;
  }

  try {
    await resend.emails.send({ from: env.EMAIL_FROM, to, subject, html });
  } catch (error) {
    console.error("Email delivery failed", error);
  }
}

export async function sendComplaintStatusEmail(input: {
  residentEmail: string;
  complaintDescription: string;
  previousStatus: string;
  newStatus: string;
  actorName: string;
}) {
  await sendEmail(
    input.residentEmail,
    "Your complaint status has been updated",
    `<p>Your complaint status has been updated.</p>
     <p><strong>Complaint:</strong> ${input.complaintDescription}</p>
     <p><strong>Previous Status:</strong> ${input.previousStatus}</p>
     <p><strong>New Status:</strong> ${input.newStatus}</p>
     <p><strong>Updated by:</strong> ${input.actorName}</p>`
  );
}

export async function sendImportantNoticeEmail(title: string, content: string) {
  const residents = await prisma.user.findMany({
    where: { role: "RESIDENT" },
    select: { email: true }
  });
  if (residents.length === 0) return;
  await sendEmail(
    residents.map((resident) => resident.email),
    "New Important Society Notice",
    `<p><strong>${title}</strong></p><p>${content}</p>`
  );
}
