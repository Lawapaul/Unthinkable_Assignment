import { Router } from "express";
import { dashboardHandler } from "../controllers/dashboard.controller.js";
import { asyncHandler } from "../middleware/asyncHandler.js";

export const dashboardRouter = Router();

dashboardRouter.get("/", asyncHandler(dashboardHandler));
