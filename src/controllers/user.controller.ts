import type { Request, Response } from "express";
import * as userService from "../services/user.service";

export async function me(req: Request, res: Response): Promise<void> {
  const userId = req.user!.sub;
  const user = await userService.getUserById(userId);
  res.json({ success: true, data: user });
}
