import api from "./api";
import { User, UserRole } from "../types";

export interface AdminRegisterPayload {
  name: string;
  email: string;
  password: string;
  adminSecret?: string;
  department?: string;
  designation?: string;
}

export interface EmployeeRegisterPayload {
  name: string;
  email: string;
  password: string;
  department: string;
  employeeId?: string;
  designation?: string;
  phoneNumber?: string;
}

// Admin specific endpoints
export const adminLogin = async (email: string, password: string): Promise<User> => {
  const { data } = await api.post("/auth/admin/login", { email, password });
  return data.data;
};

export const adminRegister = async (payload: AdminRegisterPayload): Promise<User> => {
  const { data } = await api.post("/auth/admin/register", payload);
  return data.data;
};

// Employee specific endpoints
export const employeeLogin = async (email: string, password: string): Promise<User> => {
  const { data } = await api.post("/auth/employee/login", { email, password });
  return data.data;
};

export const employeeRegister = async (payload: EmployeeRegisterPayload): Promise<User> => {
  const { data } = await api.post("/auth/employee/register", payload);
  return data.data;
};

// Unified login with role / portal detection
export const login = async (
  email: string,
  password: string,
  portal?: "admin" | "employee"
): Promise<User> => {
  const { data } = await api.post("/auth/login", { email, password, portal });
  return data.data;
};

// Unified register
export const register = async (
  name: string,
  email: string,
  password: string,
  department?: string,
  role?: UserRole
): Promise<User> => {
  const { data } = await api.post("/auth/register", {
    name,
    email,
    password,
    department,
    role,
  });
  return data.data;
};

// Current profile
export const getMe = async (): Promise<User> => {
  const { data } = await api.get("/auth/me");
  return data.data;
};
