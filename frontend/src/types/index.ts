export type UserRole = "admin" | "employee" | "staff" | "viewer";

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  department?: string;
  employeeId?: string;
  designation?: string;
  phoneNumber?: string;
  token?: string;
}

export type KMRLDepartment =
  | "Engineering"
  | "Maintenance"
  | "Operations"
  | "HR"
  | "Safety"
  | "Signalling & Telecom";

export type ProcessingMode = "AUTO" | "MANUAL";

export type KMRLDocumentStatus = "Pending" | "Processing" | "Resolved";

export interface AIAnalysis {
  problemStatement?: string;
  suggestedSolution?: string;
  summary?: string;
  keyPoints?: string[];
  severity?: "Critical" | "High" | "Medium" | "Low";
  confidenceScore: number;
}

export interface AdminResolution {
  approvedSolution: string;
  approvedBy: string;
  approvedAt: string;
  modeUsed: ProcessingMode;
  comments?: string;
}

export interface KMRLDocument {
  id: string;
  title: string;
  originalFileName: string;
  fileType: string;
  fileSizeKb: number;
  detectedDepartment: KMRLDepartment;
  assignedDepartment: KMRLDepartment;
  mode: ProcessingMode;
  status: KMRLDocumentStatus;
  confidenceScore?: number;
  aiAnalysis: AIAnalysis;
  adminResolution?: AdminResolution;
  uploader: {
    name: string;
    email: string;
    role: string;
    department: string;
  };
  createdAt: string;
  updatedAt: string;
}

// Backwards compatibility types for existing views
export type DocumentCategory =
  | "engineering"
  | "safety"
  | "compliance"
  | "hr"
  | "finance"
  | "general"
  | "maintenance"
  | "operations";

export type DocumentStatus = "pending" | "processed" | "failed" | "completed";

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
