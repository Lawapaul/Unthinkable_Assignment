import { z } from "zod";

export const noticeSchema = z.object({
  title: z.string().min(3).max(120),
  content: z.string().min(5).max(2000),
  isImportant: z.coerce.boolean().default(false)
});
