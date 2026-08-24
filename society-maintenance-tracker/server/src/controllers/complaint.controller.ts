import type { Request, Response } from "express";
import { sendPaginated, sendSuccess } from "../utils/apiResponse.js";
import {
  createComplaint,
  getComplaintForUser,
  listComplaints,
  updatePriority,
  updateStatus
} from "../services/complaint.service.js";

export async function createComplaintHandler(req: Request, res: Response) {
  const complaint = await createComplaint(req.user!.id, req.body, req.file);
  return sendSuccess(res, complaint, 201);
}

export async function listComplaintsHandler(req: Request, res: Response) {
  const result = await listComplaints({
    userId: req.user!.id,
    role: req.user!.role,
    query: req.query as Record<string, string | number | undefined>
  });
  return sendPaginated(res, result.data, result.pagination);
}

export async function getComplaintHandler(req: Request, res: Response) {
  const complaint = await getComplaintForUser(req.params.id, req.user!.id, req.user!.role);
  return sendSuccess(res, complaint);
}

export async function getComplaintHistoryHandler(req: Request, res: Response) {
  const complaint = await getComplaintForUser(req.params.id, req.user!.id, req.user!.role);
  return sendSuccess(res, complaint.history);
}

export async function updatePriorityHandler(req: Request, res: Response) {
  const complaint = await updatePriority(req.params.id, req.body.priority);
  return sendSuccess(res, complaint);
}

export async function updateStatusHandler(req: Request, res: Response) {
  const complaint = await updateStatus(req.params.id, req.user!.id, req.body.status, req.body.note);
  return sendSuccess(res, complaint);
}
