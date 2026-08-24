import { ComplaintPriority, ComplaintStatus } from "@prisma/client";
import { z } from "zod";

export const complaintCategories = [
  "Plumbing",
  "Electrical",
  "Cleaning",
  "Security",
  "Lift",
  "Parking",
  "Water",
  "Maintenance",
  "Other"
] as const;

export const createComplaintSchema = z.object({
  category: z.enum(complaintCategories),
  description: z.string().min(10).max(1000)
});

export const updatePrioritySchema = z.object({
  priority: z.nativeEnum(ComplaintPriority)
});

export const updateStatusSchema = z.object({
  status: z.nativeEnum(ComplaintStatus),
  note: z.string().max(500).optional()
});

const emptyToUndefined = (value: unknown) => (value === "" ? undefined : value);

export const listComplaintQuerySchema = z.object({
  category: z.preprocess(emptyToUndefined, z.enum(complaintCategories).optional()),
  status: z.preprocess(emptyToUndefined, z.nativeEnum(ComplaintStatus).optional()),
  priority: z.preprocess(emptyToUndefined, z.nativeEnum(ComplaintPriority).optional()),
  overdue: z.preprocess(emptyToUndefined, z.enum(["true", "false"]).optional()),
  dateFrom: z.preprocess(emptyToUndefined, z.string().datetime({ offset: true }).or(z.string().date()).optional()),
  dateTo: z.preprocess(emptyToUndefined, z.string().datetime({ offset: true }).or(z.string().date()).optional()),
  page: z.preprocess(emptyToUndefined, z.coerce.number().int().positive().optional()),
  limit: z.preprocess(emptyToUndefined, z.coerce.number().int().positive().max(100).optional()),
  sortBy: z.preprocess(emptyToUndefined, z.enum(["createdAt", "priority", "status", "category"]).optional()),
  sortOrder: z.preprocess(emptyToUndefined, z.enum(["asc", "desc"]).optional())
});
