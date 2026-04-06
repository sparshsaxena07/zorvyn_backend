import type { Request, Response } from "express";
import * as authService from "../services/auth.service";
import type { RegisterBody, LoginBody } from "../schemas/auth.schemas";

export async function register(req: Request, res: Response): Promise<void> {
  const body = req.body as RegisterBody;
  const result = await authService.registerUser(body);
  res.status(201).json({ success: true, data: result });
}

export async function login(req: Request, res: Response): Promise<void> {
  const body = req.body as LoginBody;
  const result = await authService.loginUser(body);
  res.json({ success: true, data: result });
}
