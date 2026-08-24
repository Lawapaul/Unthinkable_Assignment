import { Router } from "express";
import { asyncHandler } from "../middleware/asyncHandler.js";
import { requireRole } from "../middleware/auth.js";
import { upload } from "../middleware/upload.js";
import { validateBody, validateQuery } from "../middleware/validate.js";
import {
  createComplaintHandler,
  getComplaintHandler,
  getComplaintHistoryHandler,
  listComplaintsHandler,
  updatePriorityHandler,
  updateStatusHandler
} from "../controllers/complaint.controller.js";
import {
  createComplaintSchema,
  listComplaintQuerySchema,
  updatePrioritySchema,
  updateStatusSchema
} from "../validators/complaint.validator.js";

export const complaintRouter = Router();

complaintRouter.post(
  "/",
  requireRole("RESIDENT"),
  upload.single("photo"),
  validateBody(createComplaintSchema),
  asyncHandler(createComplaintHandler)
);
complaintRouter.get("/", validateQuery(listComplaintQuerySchema), asyncHandler(listComplaintsHandler));
complaintRouter.get("/:id", asyncHandler(getComplaintHandler));
complaintRouter.get("/:id/history", asyncHandler(getComplaintHistoryHandler));
complaintRouter.patch(
  "/:id/priority",
  requireRole("ADMIN"),
  validateBody(updatePrioritySchema),
  asyncHandler(updatePriorityHandler)
);
complaintRouter.patch(
  "/:id/status",
  requireRole("ADMIN"),
  validateBody(updateStatusSchema),
  asyncHandler(updateStatusHandler)
);
