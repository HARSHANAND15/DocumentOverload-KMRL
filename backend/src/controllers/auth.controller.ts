import { Request, Response } from "express";
import { Admin, IAdmin } from "../models/Admin.model";
import { Employee, IEmployee } from "../models/Employee.model";
import { generateToken } from "../utils/generateToken";
import { env } from "../config/env";
import { AuthRequest } from "../types";

/**
 * EMAIL VALIDATION HELPERS
 * Enforces strict distinction between Administrator and Employee email addresses.
 */

// Admin emails must match designated KMRL administrative patterns
export const isAdminEmail = (email: string): boolean => {
  if (!email) return false;
  const lower = email.toLowerCase().trim();
  return (
    lower.endsWith("@admin.kmrl.co.in") ||
    lower.endsWith("@kmrl-admin.gov.in") ||
    lower.startsWith("admin.") ||
    lower.startsWith("admin@") ||
    lower.includes(".admin@") ||
    lower === "admin@kmrl.co.in"
  );
};

// Employee emails must belong to employee domains and CANNOT use admin handles
export const isEmployeeEmail = (email: string): boolean => {
  if (!email) return false;
  const lower = email.toLowerCase().trim();

  // If it's an admin format, it cannot be an employee email
  if (isAdminEmail(lower)) return false;

  return (
    lower.endsWith("@kmrl.co.in") ||
    lower.endsWith("@employee.kmrl.co.in") ||
    lower.endsWith("@staff.kmrl.co.in") ||
    /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(lower)
  );
};

// Format admin response
const formatAdminResponse = (admin: IAdmin) => {
  return {
    id: admin._id,
    name: admin.name,
    email: admin.email,
    role: "admin",
    department: admin.department || "Operations & Administration",
    designation: admin.designation || "System Administrator",
    employeeId: admin.employeeId || "",
    phoneNumber: admin.phoneNumber || "",
    collection: "admins",
    token: generateToken(admin._id.toString(), "admin", admin.email),
  };
};

// Format employee response
const formatEmployeeResponse = (employee: IEmployee) => {
  return {
    id: employee._id,
    name: employee.name,
    email: employee.email,
    role: employee.role,
    department: employee.department,
    employeeId: employee.employeeId,
    designation: employee.designation || "Technical Staff",
    phoneNumber: employee.phoneNumber || "",
    collection: "employees",
    token: generateToken(employee._id.toString(), employee.role, employee.email),
  };
};

/**
 * @desc    ADMIN SIGN IN (Queries MongoDB 'admins' collection)
 * @route   POST /api/auth/admin/login
 * @access  Public
 */
export const adminLogin = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Admin email and password are required.",
      });
    }

    const cleanEmail = email.toLowerCase().trim();

    // Enforce email distinction: Employee emails cannot sign in to the Admin Portal
    if (!isAdminEmail(cleanEmail)) {
      return res.status(403).json({
        success: false,
        message:
          "Access Denied: Standard employee emails cannot be used on the Admin Portal. Please use your official Admin ID (e.g. rajesh.kumar@admin.kmrl.co.in or admin@kmrl.co.in).",
      });
    }

    // Query exclusively from the 'admins' collection
    const admin = await Admin.findOne({ email: cleanEmail }).select("+password");
    if (!admin || !(await admin.comparePassword(password))) {
      return res.status(401).json({
        success: false,
        message: "Invalid admin credentials.",
      });
    }

    admin.lastLogin = new Date();
    await admin.save();

    res.status(200).json({
      success: true,
      message: "Admin login successful",
      data: formatAdminResponse(admin),
    });
  } catch (error) {
    res.status(500).json({ success: false, message: "Admin login failed", error });
  }
};

/**
 * @desc    ADMIN REGISTRATION (Stores directly in MongoDB 'admins' collection)
 * @route   POST /api/auth/admin/register
 * @access  Public (Protected with adminSecret)
 */
export const adminRegister = async (req: Request, res: Response) => {
  try {
    const { name, email, password, adminSecret, department, designation, employeeId } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "Name, admin email, and password are required.",
      });
    }

    const cleanEmail = email.toLowerCase().trim();

    // Verify admin email format
    if (!isAdminEmail(cleanEmail)) {
      return res.status(400).json({
        success: false,
        message:
          "Invalid Admin Email. Admin registration requires an authorized administrator email (e.g. name@admin.kmrl.co.in). Standard employee emails are not permitted.",
      });
    }

    // Admin registration must always be authorized by the server-side key.
    // Allowing the field to be omitted would make this public registration.
    if (!adminSecret || adminSecret !== env.adminSecret) {
      return res.status(403).json({
        success: false,
        message: "A valid Admin Authorization Key is required for registration.",
      });
    }

    // Check if already exists in 'admins' collection
    const existingAdmin = await Admin.findOne({ email: cleanEmail });
    if (existingAdmin) {
      return res.status(400).json({
        success: false,
        message: "An admin account with this email already exists in 'admins' collection.",
      });
    }

    // Also verify email is not used in 'employees' collection
    const existingEmployee = await Employee.findOne({ email: cleanEmail });
    if (existingEmployee) {
      return res.status(400).json({
        success: false,
        message: "This email is already registered as an employee. Duplicate accounts across roles are forbidden.",
      });
    }

    // Save strictly to 'admins' collection
    const admin = await Admin.create({
      name: name.trim(),
      email: cleanEmail,
      password,
      role: "admin",
      department: department?.trim() || "Operations & Administration",
      designation: designation?.trim() || "System Administrator",
      employeeId: employeeId?.trim() || "KMRL-ADM-" + Math.floor(100 + Math.random() * 900),
      adminSecret,
    });

    res.status(201).json({
      success: true,
      message: "Admin registered successfully in 'admins' collection",
      data: formatAdminResponse(admin),
    });
  } catch (error) {
    res.status(500).json({ success: false, message: "Admin registration failed", error });
  }
};

/**
 * @desc    EMPLOYEE SIGN IN (Queries MongoDB 'employees' collection)
 * @route   POST /api/auth/employee/login
 * @access  Public
 */
export const employeeLogin = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Employee email and password are required.",
      });
    }

    const cleanEmail = email.toLowerCase().trim();

    // Enforce email distinction: Admin emails cannot sign in through Employee portal
    if (isAdminEmail(cleanEmail)) {
      return res.status(403).json({
        success: false,
        message:
          "Admin email detected. Administrator accounts must sign in using the Admin Sign In portal.",
      });
    }

    // Query exclusively from the 'employees' collection
    const employee = await Employee.findOne({ email: cleanEmail }).select("+password");
    if (!employee || !(await employee.comparePassword(password))) {
      return res.status(401).json({
        success: false,
        message: "Invalid employee credentials.",
      });
    }

    employee.lastLogin = new Date();
    await employee.save();

    res.status(200).json({
      success: true,
      message: "Employee login successful",
      data: formatEmployeeResponse(employee),
    });
  } catch (error) {
    res.status(500).json({ success: false, message: "Employee login failed", error });
  }
};

/**
 * @desc    EMPLOYEE REGISTRATION (Stores directly in MongoDB 'employees' collection)
 * @route   POST /api/auth/employee/register
 * @access  Public
 */
export const employeeRegister = async (req: Request, res: Response) => {
  try {
    const {
      name,
      email,
      password,
      department,
      employeeId,
      designation,
      phoneNumber,
    } = req.body;

    if (!name || !email || !password || !department) {
      return res.status(400).json({
        success: false,
        message: "Name, employee email, password, and department are required fields.",
      });
    }

    const cleanEmail = email.toLowerCase().trim();

    // Verify that admin email is NOT used for employee registration
    if (isAdminEmail(cleanEmail)) {
      return res.status(400).json({
        success: false,
        message:
          "Admin email format detected. Administrator emails cannot be used for Employee accounts. Please use your KMRL staff email (e.g. name@kmrl.co.in).",
      });
    }

    if (!isEmployeeEmail(cleanEmail)) {
      return res.status(400).json({
        success: false,
        message: "Invalid employee email. Please provide a valid KMRL staff email (e.g. employee@kmrl.co.in).",
      });
    }

    // Check if email exists in 'employees' collection
    const existingEmployee = await Employee.findOne({ email: cleanEmail });
    if (existingEmployee) {
      return res.status(400).json({
        success: false,
        message: "An employee account with this email already exists in 'employees' collection.",
      });
    }

    // Also check 'admins' collection to prevent collision
    const existingAdmin = await Admin.findOne({ email: cleanEmail });
    if (existingAdmin) {
      return res.status(400).json({
        success: false,
        message: "This email is registered under Admin accounts. Cannot create duplicate employee profile.",
      });
    }

    const generatedEmpId = employeeId?.trim() || "KMRL-EMP-" + Math.floor(1000 + Math.random() * 9000);

    // Verify employeeId is unique in 'employees' collection
    const existingId = await Employee.findOne({ employeeId: generatedEmpId });
    if (existingId) {
      return res.status(400).json({
        success: false,
        message: `Employee ID '${generatedEmpId}' is already assigned.`,
      });
    }

    // Save strictly to 'employees' collection
    const employee = await Employee.create({
      name: name.trim(),
      email: cleanEmail,
      password,
      role: "employee",
      department: department.trim(),
      employeeId: generatedEmpId,
      designation: designation?.trim() || "Technical Staff",
      phoneNumber: phoneNumber?.trim() || "",
    });

    res.status(201).json({
      success: true,
      message: "Employee registered successfully in 'employees' collection",
      data: formatEmployeeResponse(employee),
    });
  } catch (error) {
    res.status(500).json({ success: false, message: "Employee registration failed", error });
  }
};

/**
 * @desc    UNIFIED LOGIN ROUTE (Auto-routes to 'admins' or 'employees' collection)
 * @route   POST /api/auth/login
 * @access  Public
 */
export const loginUser = async (req: Request, res: Response) => {
  const { portal, email } = req.body;

  if (portal === "admin" || (email && isAdminEmail(email))) {
    return adminLogin(req, res);
  }
  return employeeLogin(req, res);
};

/**
 * @desc    UNIFIED REGISTRATION ROUTE
 * @route   POST /api/auth/register
 * @access  Public
 */
export const registerUser = async (req: Request, res: Response) => {
  const { role, email } = req.body;

  if (role === "admin" || (email && isAdminEmail(email))) {
    return adminRegister(req, res);
  }
  return employeeRegister(req, res);
};

/**
 * @desc    GET CURRENT USER PROFILE (Fetches from proper collection based on role)
 * @route   GET /api/auth/me
 * @access  Protected
 */
export const getMe = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ success: false, message: "Not authorized" });
    }

    if (req.user.role === "admin") {
      const admin = await Admin.findById(req.user.id);
      if (!admin) {
        return res.status(404).json({ success: false, message: "Admin profile not found" });
      }
      return res.status(200).json({ success: true, data: formatAdminResponse(admin) });
    } else {
      const employee = await Employee.findById(req.user.id);
      if (!employee) {
        return res.status(404).json({ success: false, message: "Employee profile not found" });
      }
      return res.status(200).json({ success: true, data: formatEmployeeResponse(employee) });
    }
  } catch (error) {
    res.status(500).json({ success: false, message: "Failed to fetch user profile", error });
  }
};

/**
 * @desc    SEED INITIAL ADMIN & EMPLOYEE (Seeded in separate collections)
 */
export const seedDefaultUsers = async () => {
  try {
    // 1. Seed Admin in 'admins' collection
    const adminEmail = "rajesh.kumar@admin.kmrl.co.in";
    const existingAdmin = await Admin.findOne({ email: adminEmail });
    if (!existingAdmin) {
      await Admin.create({
        name: "Rajesh Kumar",
        email: adminEmail,
        password: "password123",
        role: "admin",
        department: "Operations & Administration",
        designation: "Chief Technical Controller",
        employeeId: "KMRL-ADM-001",
        adminSecret: env.adminSecret,
      });
      console.log(`[Seed] Created default Admin in 'admins' collection: ${adminEmail} (pwd: password123)`);
    }

    // 2. Seed Employee in 'employees' collection
    const employeeEmail = "priya.nair@kmrl.co.in";
    const existingEmployee = await Employee.findOne({ email: employeeEmail });
    if (!existingEmployee) {
      await Employee.create({
        name: "Priya Nair",
        email: employeeEmail,
        password: "password123",
        role: "employee",
        department: "Maintenance",
        designation: "Rolling Stock Senior Engineer",
        employeeId: "KMRL-EMP-1042",
      });
      console.log(`[Seed] Created default Employee in 'employees' collection: ${employeeEmail} (pwd: password123)`);
    }
  } catch (err) {
    console.error("[Seed] User seeding error:", err);
  }
};
