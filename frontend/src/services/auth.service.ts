import api from "./api";
import { User } from "../types";

export const login = async (email: string, password: string): Promise<User> => {
  const { data } = await api.post("/auth/login", { email, password });
  return data.data;
};

export const register = async (
  name: string,
  email: string,
  password: string,
  department?: string
): Promise<User> => {
  const { data } = await api.post("/auth/register", { name, email, password, department });
  return data.data;
};
