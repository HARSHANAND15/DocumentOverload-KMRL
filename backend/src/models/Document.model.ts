import mongoose, { Schema, Document as MongoDocument } from "mongoose";
import {
  DocumentCategory,
  DocumentStatus,
  KMRLDepartment,
  ProcessingMode,
  Severity,
} from "../types";

export interface IAiAnalysis {
  problemStatement?: string;
  suggestedSolution?: string;
  summary?: string;
  keyPoints: string[];
  severity?: Severity;
  confidenceScore?: number;
}

export interface IAdminResolution {
  approvedSolution: string;
  approvedBy: string;
  approvedAt: Date;
  modeUsed: ProcessingMode;
  comments?: string;
}

export interface IDocument extends MongoDocument {
  title: string;
  originalFileName: string;
  filePath: string;
  fileType: string;
  fileSizeKb: number;
  category: DocumentCategory;
  aiSummary?: string;
  status: DocumentStatus;
  detectedDepartment: KMRLDepartment;
  assignedDepartment: KMRLDepartment;
  mode: ProcessingMode;
  confidenceScore?: number;
  aiAnalysis: IAiAnalysis;
  adminResolution?: IAdminResolution;
  uploadedBy: mongoose.Types.ObjectId;
  uploaderModel: "Admin" | "Employee";
  version: number;
  tags: string[];
  createdAt: Date;
  updatedAt: Date;
}

const DocumentSchema = new Schema<IDocument>(
  {
    title: { type: String, required: true, trim: true },
    originalFileName: { type: String, required: true },
    filePath: { type: String, required: true },
    fileType: { type: String, required: true },
    fileSizeKb: { type: Number, required: true },
    category: {
      type: String,
      enum: [
        "engineering",
        "maintenance",
        "operations",
        "safety",
        "compliance",
        "hr",
        "finance",
        "general",
      ],
      default: "general",
    },
    aiSummary: { type: String },
    status: {
      type: String,
      enum: ["Pending", "Processing", "Resolved"],
      default: "Pending",
    },
    detectedDepartment: {
      type: String,
      enum: [
        "Engineering",
        "Maintenance",
        "Operations",
        "HR",
        "Safety",
        "Signalling & Telecom",
      ],
      default: "Operations",
    },
    assignedDepartment: {
      type: String,
      enum: [
        "Engineering",
        "Maintenance",
        "Operations",
        "HR",
        "Safety",
        "Signalling & Telecom",
      ],
      default: "Operations",
    },
    mode: {
      type: String,
      enum: ["AUTO", "MANUAL"],
      default: "AUTO",
    },
    confidenceScore: { type: Number, min: 0, max: 1 },
    aiAnalysis: {
      problemStatement: { type: String },
      suggestedSolution: { type: String },
      summary: { type: String },
      keyPoints: [{ type: String }],
      severity: {
        type: String,
        enum: ["Critical", "High", "Medium", "Low"],
      },
      confidenceScore: { type: Number, min: 0, max: 1 },
    },
    adminResolution: {
      approvedSolution: { type: String },
      approvedBy: { type: String },
      approvedAt: { type: Date },
      modeUsed: { type: String, enum: ["AUTO", "MANUAL"] },
      comments: { type: String },
    },
    uploadedBy: {
      type: Schema.Types.ObjectId,
      required: true,
      refPath: "uploaderModel", // Dynamic reference to 'admins' or 'employees' collection
    },
    uploaderModel: {
      type: String,
      required: true,
      enum: ["Admin", "Employee"],
      default: "Employee",
    },
    version: { type: Number, default: 1 },
    tags: [{ type: String, trim: true }],
  },
  {
    timestamps: true,
    collection: "documents",
    toJSON: {
      virtuals: true,
      transform: (_doc, ret: Record<string, unknown>) => {
        // Provide a stable, frontend-friendly document identifier and uploader
        // shape while retaining `_id`/`uploadedBy` for API consumers that use
        // Mongo-native field names.
        ret.id = String(ret._id || "");
        ret.workflowStatus = ret.status;
        delete ret.filePath;
        if (ret.uploadedBy && typeof ret.uploadedBy === "object") {
          ret.uploader = ret.uploadedBy;
        }
        return ret;
      },
    },
  }
);

DocumentSchema.index({ title: "text", tags: "text", aiSummary: "text" });

export const DocumentModel = mongoose.model<IDocument>("Document", DocumentSchema);
