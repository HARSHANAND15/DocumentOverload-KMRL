import mongoose, { Schema, Document as MongoDocument } from "mongoose";

export interface IAuditLog extends MongoDocument {
  action: string;
  performedBy: mongoose.Types.ObjectId;
  performerModel: "Admin" | "Employee";
  targetDocument?: mongoose.Types.ObjectId;
  details?: string;
  createdAt: Date;
  updatedAt: Date;
}

const AuditLogSchema = new Schema<IAuditLog>(
  {
    action: { type: String, required: true },
    performedBy: {
      type: Schema.Types.ObjectId,
      required: true,
      refPath: "performerModel", // Dynamic reference to 'admins' or 'employees' collection
    },
    performerModel: {
      type: String,
      required: true,
      enum: ["Admin", "Employee"],
      default: "Employee",
    },
    targetDocument: { type: Schema.Types.ObjectId, ref: "Document" },
    details: { type: String },
  },
  {
    timestamps: true,
    collection: "audit_logs",
  }
);

export const AuditLog = mongoose.model<IAuditLog>("AuditLog", AuditLogSchema);
