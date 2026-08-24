import type { Request, Response } from "express";
import { sendSuccess } from "../utils/apiResponse.js";
import { createNotice, deleteNotice, listNotices, updateNotice } from "../services/notice.service.js";

export async function listNoticesHandler(_req: Request, res: Response) {
  return sendSuccess(res, await listNotices());
}

export async function createNoticeHandler(req: Request, res: Response) {
  return sendSuccess(res, await createNotice(req.user!.id, req.body), 201);
}

export async function updateNoticeHandler(req: Request, res: Response) {
  return sendSuccess(res, await updateNotice(req.params.id, req.body));
}

export async function deleteNoticeHandler(req: Request, res: Response) {
  await deleteNotice(req.params.id);
  return res.status(204).send();
}
