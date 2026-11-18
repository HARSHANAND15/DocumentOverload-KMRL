import { Request } from "express";

export type UserRole = "admin" | "staff" | "employee" | "viewer";

export interface JwtPayload {
  id: string;
  role: UserRole;
  email?: string;
  department?: string;
}

export interface AuthRequest extends Request {
  user?: JwtPayload;
}

export type DocumentCategory =
  | "engineering"
  | "safety"
  | "compliance"
  | "hr"
  | "finance"
  | "general";

export type DocumentStatus = "pending" | "processed" | "failed";
