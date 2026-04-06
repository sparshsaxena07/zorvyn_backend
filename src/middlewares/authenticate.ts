import type { Request, Response, NextFunction } from "express";
import { AppError } from "../utils/appError";
import { verifyAccessToken } from "../utils/jwt";
import { prisma } from "../utils/prisma";

export async function authenticate(req: Request, _res: Response, next: NextFunction): Promise<void> {
  try {
    const header = req.headers.authorization;
    if (!header?.startsWith("Bearer ")) {
      throw new AppError("Missing or invalid Authorization header", 401);
    }
    const token = header.slice("Bearer ".length).trim();
    if (!token) {
      throw new AppError("Missing token", 401);
    }

    let payload;
    try {
      payload = verifyAccessToken(token);
    } catch {
      throw new AppError("Invalid or expired token", 401);
    }

    const user = await prisma.user.findUnique({
      where: { id: payload.sub },
      select: { id: true, role: true, isActive: true },
    });

    if (!user) {
      throw new AppError("User not found", 401);
    }
    if (!user.isActive) {
      throw new AppError("Account is disabled", 403);
    }

    req.user = { sub: user.id, role: user.role };
    next();
  } catch (err) {
    next(err);
  }
}
