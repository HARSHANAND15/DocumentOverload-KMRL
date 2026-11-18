import mongoose, { Schema, Document as MongoDocument } from "mongoose";
import bcrypt from "bcryptjs";

export interface IAdmin extends MongoDocument {
  name: string;
  email: string;
  password: string;
  role: "admin";
  adminSecret?: string;
  department: string;
  designation: string;
  employeeId?: string;
  phoneNumber?: string;
  isActive: boolean;
  lastLogin?: Date;
  createdAt: Date;
  updatedAt: Date;
  comparePassword(candidate: string): Promise<boolean>;
}

const AdminSchema = new Schema<IAdmin>(
  {
    name: { type: String, required: true, trim: true },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: { type: String, required: true, minlength: 6, select: false },
    role: { type: String, default: "admin", immutable: true },
    adminSecret: { type: String, trim: true },
    department: {
      type: String,
      default: "Operations & Administration",
      trim: true,
    },
    designation: {
      type: String,
      default: "System Administrator",
      trim: true,
    },
    employeeId: { type: String, trim: true },
    phoneNumber: { type: String, trim: true },
    isActive: { type: Boolean, default: true },
    lastLogin: { type: Date },
  },
  {
    timestamps: true,
    collection: "admins", // Stored in dedicated 'admins' MongoDB collection
  }
);

AdminSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();
  this.password = await bcrypt.hash(this.password, 10);
  next();
});

AdminSchema.methods.comparePassword = function (candidate: string): Promise<boolean> {
  return bcrypt.compare(candidate, this.password);
};

export const Admin = mongoose.model<IAdmin>("Admin", AdminSchema, "admins");
