import { Router } from "express";
import { asyncHandler } from "../middleware/asyncHandler.js";
import { requireRole } from "../middleware/auth.js";
import { validateBody } from "../middleware/validate.js";
import { createNoticeHandler, deleteNoticeHandler, listNoticesHandler, updateNoticeHandler } from "../controllers/notice.controller.js";
import { noticeSchema } from "../validators/notice.validator.js";

export const noticeRouter = Router();

noticeRouter.get("/", asyncHandler(listNoticesHandler));
noticeRouter.post("/", requireRole("ADMIN"), validateBody(noticeSchema), asyncHandler(createNoticeHandler));
noticeRouter.patch("/:id", requireRole("ADMIN"), validateBody(noticeSchema), asyncHandler(updateNoticeHandler));
noticeRouter.delete("/:id", requireRole("ADMIN"), asyncHandler(deleteNoticeHandler));
