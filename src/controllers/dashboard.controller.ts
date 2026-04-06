import type { Request, Response } from "express";
import * as dashboardService from "../services/dashboard.service";

export async function summary(_req: Request, res: Response): Promise<void> {
  const data = await dashboardService.getDashboardSummary();
  res.json({ success: true, data });
}
