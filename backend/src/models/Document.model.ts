import mongoose, { Schema, Document as MongoDocument } from "mongoose";
import { DocumentCategory, DocumentStatus } from "../types";

export interface IDocument extends MongoDocument {
  title: string;
  originalFileName: string;
  filePath: string;
  fileType: string;
  fileSizeKb: number;
  category: DocumentCategory;
  aiSummary?: string;
  status: DocumentStatus;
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
      enum: ["engineering", "safety", "compliance", "hr", "finance", "general"],
      default: "general",
    },
    aiSummary: { type: String },
    status: {
      type: String,
      enum: ["pending", "processed", "failed"],
      default: "pending",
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
  }
);

DocumentSchema.index({ title: "text", tags: "text", aiSummary: "text" });

export const DocumentModel = mongoose.model<IDocument>("Document", DocumentSchema);
