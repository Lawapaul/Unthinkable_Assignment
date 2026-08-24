import { Router } from "express";
import rateLimit from "express-rate-limit";
import { loginHandler, meHandler, registerHandler } from "../controllers/auth.controller.js";
import { asyncHandler } from "../middleware/asyncHandler.js";
import { authenticate } from "../middleware/auth.js";
import { validateBody } from "../middleware/validate.js";
import { loginSchema, registerSchema } from "../validators/auth.validator.js";

const authLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 20 });
export const authRouter = Router();

authRouter.post("/register", authLimiter, validateBody(registerSchema), asyncHandler(registerHandler));
authRouter.post("/login", authLimiter, validateBody(loginSchema), asyncHandler(loginHandler));
authRouter.get("/me", authenticate, asyncHandler(meHandler));
