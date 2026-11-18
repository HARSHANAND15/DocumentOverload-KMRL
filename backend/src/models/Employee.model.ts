import mongoose, { Schema, Document as MongoDocument } from "mongoose";
import bcrypt from "bcryptjs";

export interface IEmployee extends MongoDocument {
  name: string;
  email: string;
  password: string;
  role: "employee" | "staff";
  department: string;
  employeeId: string;
  designation?: string;
  phoneNumber?: string;
  isActive: boolean;
  lastLogin?: Date;
  createdAt: Date;
  updatedAt: Date;
  comparePassword(candidate: string): Promise<boolean>;
}

const EmployeeSchema = new Schema<IEmployee>(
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
    role: {
      type: String,
      enum: ["employee", "staff"],
      default: "employee",
    },
    department: {
      type: String,
      required: true,
      trim: true,
    },
    employeeId: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    designation: {
      type: String,
      trim: true,
      default: "Technical Staff",
    },
    phoneNumber: { type: String, trim: true },
    isActive: { type: Boolean, default: true },
    lastLogin: { type: Date },
  },
  {
    timestamps: true,
    collection: "employees", // Stored in dedicated 'employees' MongoDB collection
  }
);

EmployeeSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();
  this.password = await bcrypt.hash(this.password, 10);
  next();
});

EmployeeSchema.methods.comparePassword = function (candidate: string): Promise<boolean> {
  return bcrypt.compare(candidate, this.password);
};

export const Employee = mongoose.model<IEmployee>(
  "Employee",
  EmployeeSchema,
  "employees"
);
