import { Router } from "express";
import { authenticate } from "../middlewares/authenticate";
import { requireRole } from "../middlewares/requireRole";
import { asyncHandler } from "../utils/asyncHandler";
import * as dashboardController from "../controllers/dashboard.controller";

const router = Router();

router.use(authenticate);
router.get("/summary", requireRole("ADMIN", "ANALYST", "VIEWER"), asyncHandler(dashboardController.summary));

export default router;
