export type UserRole = "admin" | "staff" | "viewer";

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  token: string;
}

export type DocumentCategory =
  | "engineering"
  | "safety"
  | "compliance"
  | "hr"
  | "finance"
  | "general";

export type DocumentStatus = "pending" | "processed" | "failed";

export interface DocItem {
  _id: string;
  title: string;
  originalFileName: string;
  fileType: string;
  fileSizeKb: number;
  category: DocumentCategory;
  aiSummary?: string;
  status: DocumentStatus;
  tags: string[];
  createdAt: string;
  uploadedBy: { name: string; email: string; role: UserRole };
}
