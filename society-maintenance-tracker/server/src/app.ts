import cors from "cors";
import express from "express";
import helmet from "helmet";
import swaggerUi from "swagger-ui-express";
import { env } from "./config/env.js";
import { swaggerSpec } from "./config/swagger.js";
import { authenticate, requireRole } from "./middleware/auth.js";
import { errorHandler } from "./middleware/errorHandler.js";
import { authRouter } from "./routes/auth.routes.js";
import { complaintRouter } from "./routes/complaint.routes.js";
import { dashboardRouter } from "./routes/dashboard.routes.js";
import { noticeRouter } from "./routes/notice.routes.js";

export const app = express();

app.use(helmet());
app.use(cors({ origin: env.CLIENT_URL, credentials: true }));
app.use(express.json());
app.use("/api/docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));
app.get("/api/health", (_req, res) => res.json({ success: true, data: { status: "ok" } }));
app.use("/api/auth", authRouter);
app.use("/api/complaints", authenticate, complaintRouter);
app.use("/api/notices", authenticate, noticeRouter);
app.use("/api/dashboard", authenticate, requireRole("ADMIN"), dashboardRouter);
app.use(errorHandler);
