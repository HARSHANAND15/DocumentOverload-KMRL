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
  | "maintenance"
  | "operations"
  | "safety"
  | "compliance"
  | "hr"
  | "finance"
  | "general";

/**
 * The document workflow values intentionally use the same labels exposed by
 * the React portal.  Keeping this contract here prevents the UI from having
 * to translate persistence-only status values on every request.
 */
export type DocumentStatus = "Pending" | "Processing" | "Resolved";

export type KMRLDepartment =
  | "Engineering"
  | "Maintenance"
  | "Operations"
  | "HR"
  | "Safety"
  | "Signalling & Telecom";

export type ProcessingMode = "AUTO" | "MANUAL";

export type Severity = "Critical" | "High" | "Medium" | "Low";
