import type { User } from "@prisma/client";
import { AppError } from "../utils/appError";
import { hashPassword, verifyPassword } from "../utils/password";
import { signAccessToken } from "../utils/jwt";
import { prisma } from "../utils/prisma";
import type { RegisterBody, LoginBody } from "../schemas/auth.schemas";

function sanitizeUser(user: User) {
  const { password: _p, ...rest } = user;
  return rest;
}

export async function registerUser(input: RegisterBody) {
  const existing = await prisma.user.findUnique({ where: { email: input.email.toLowerCase() } });
  if (existing) {
    throw new AppError("Email is already registered", 409);
  }

  const hashed = await hashPassword(input.password);
  const user = await prisma.user.create({
    data: {
      name: input.name.trim(),
      email: input.email.toLowerCase().trim(),
      password: hashed,
      role: "VIEWER",
    },
  });

  const token = signAccessToken(user.id, user.role);
  return { user: sanitizeUser(user), token };
}

export async function loginUser(input: LoginBody) {
  const user = await prisma.user.findUnique({
    where: { email: input.email.toLowerCase().trim() },
  });

  if (!user) {
    throw new AppError("Invalid email or password", 401);
  }
  if (!user.isActive) {
    throw new AppError("Account is disabled", 403);
  }

  const ok = await verifyPassword(input.password, user.password);
  if (!ok) {
    throw new AppError("Invalid email or password", 401);
  }

  const token = signAccessToken(user.id, user.role);
  return { user: sanitizeUser(user), token };
}
