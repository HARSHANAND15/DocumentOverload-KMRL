import jwt from "jsonwebtoken";
import { env } from "../config/env";
import { UserRole } from "../types";

export const generateToken = (id: string, role: UserRole, email?: string): string => {
  return jwt.sign({ id, role, ...(email ? { email } : {}) }, env.jwtSecret, {
    expiresIn: env.jwtExpiresIn,
  } as jwt.SignOptions);
};
