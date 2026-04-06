import jwt, { type SignOptions } from "jsonwebtoken";
import type { Role } from "@prisma/client";

export type AccessTokenPayload = {
  sub: string;
  role: Role;
};

const JWT_SECRET = process.env.JWT_SECRET;
const JWT_EXPIRES_IN: SignOptions["expiresIn"] = (process.env.JWT_EXPIRES_IN ?? "7d") as SignOptions["expiresIn"];

function requireSecret(): string {
  if (!JWT_SECRET || JWT_SECRET.length < 16) {
    throw new Error("JWT_SECRET must be set to a string of at least 16 characters");
  }
  return JWT_SECRET;
}

export function signAccessToken(userId: string, role: Role): string {
  const payload: AccessTokenPayload = { sub: userId, role };
  const options: SignOptions = { expiresIn: JWT_EXPIRES_IN };
  return jwt.sign(payload, requireSecret(), options);
}

export function verifyAccessToken(token: string): AccessTokenPayload {
  const decoded = jwt.verify(token, requireSecret()) as AccessTokenPayload;
  if (!decoded?.sub || !decoded?.role) {
    throw new Error("Invalid token payload");
  }
  return decoded;
}
