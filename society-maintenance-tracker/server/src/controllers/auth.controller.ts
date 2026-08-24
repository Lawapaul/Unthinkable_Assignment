import type { Request, Response } from "express";
import { sendSuccess } from "../utils/apiResponse.js";
import { getMe, login, registerResident } from "../services/auth.service.js";

export async function registerHandler(req: Request, res: Response) {
  const data = await registerResident(req.body);
  return sendSuccess(res, data, 201);
}

export async function loginHandler(req: Request, res: Response) {
  const data = await login(req.body);
  return sendSuccess(res, data);
}

export async function meHandler(req: Request, res: Response) {
  const data = await getMe(req.user!.id);
  return sendSuccess(res, data);
}
