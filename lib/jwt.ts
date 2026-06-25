import jwt from "jsonwebtoken";
import type { JwtPayload, UserRole } from "@/types";

const JWT_SECRET = process.env.JWT_SECRET;

export function signToken(payload: {
  sub: string;
  email: string;
  role: UserRole;
}) {
  if (!JWT_SECRET) {
    throw new Error("JWT_SECRET is not set");
  }
  return jwt.sign(payload, JWT_SECRET, { expiresIn: "7d" });
}

export function verifyToken(token: string): JwtPayload | null {
  if (!JWT_SECRET) {
    return null;
  }
  try {
    return jwt.verify(token, JWT_SECRET) as JwtPayload;
  } catch {
    return null;
  }
}
