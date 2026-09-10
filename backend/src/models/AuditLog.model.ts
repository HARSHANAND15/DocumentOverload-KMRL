import mongoose, { Schema, Document as MongoDocument } from "mongoose";

export interface IAuditLog extends MongoDocument {
  action: string;
  performedBy: mongoose.Types.ObjectId;
  targetDocument?: mongoose.Types.ObjectId;
  details?: string;
  createdAt: Date;
}

const AuditLogSchema = new Schema<IAuditLog>(
  {
    action: { type: String, required: true },
    performedBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
    targetDocument: { type: Schema.Types.ObjectId, ref: "Document" },
    details: { type: String },
  },
  { timestamps: true }
);

export const AuditLog = mongoose.model<IAuditLog>("AuditLog", AuditLogSchema);
