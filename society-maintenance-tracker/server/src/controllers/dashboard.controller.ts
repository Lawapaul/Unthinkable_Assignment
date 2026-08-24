import type { Request, Response } from "express";
import { getDashboard } from "../services/dashboard.service.js";
import { sendSuccess } from "../utils/apiResponse.js";

export async function dashboardHandler(_req: Request, res: Response) {
  return sendSuccess(res, await getDashboard());
}
