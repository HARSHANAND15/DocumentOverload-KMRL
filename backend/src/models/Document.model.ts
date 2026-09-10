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
  version: number;
  tags: string[];
  createdAt: Date;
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
    status: { type: String, enum: ["pending", "processed", "failed"], default: "pending" },
    uploadedBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
    version: { type: Number, default: 1 },
    tags: [{ type: String, trim: true }],
  },
  { timestamps: true }
);

DocumentSchema.index({ title: "text", tags: "text", aiSummary: "text" });

export const DocumentModel = mongoose.model<IDocument>("Document", DocumentSchema);
