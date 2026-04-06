import type { Request, Response, NextFunction, RequestHandler } from "express";
import type { Role } from "@prisma/client";
import { AppError } from "../utils/appError";

export function requireRole(...allowed: Role[]): RequestHandler {
  return (req: Request, _res: Response, next: NextFunction) => {
    const role = req.user?.role;
    if (!role) {
      next(new AppError("Authentication required", 401));
      return;
    }
    if (!allowed.includes(role)) {
      next(new AppError("Insufficient permissions", 403));
      return;
    }
    next();
  };
}
