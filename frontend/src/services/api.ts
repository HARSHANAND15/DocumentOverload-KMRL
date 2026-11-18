import axios from "axios";

const api = axios.create({
  baseURL: (import.meta as any).env?.VITE_API_BASE_URL || "http://localhost:5000/api",
});

api.interceptors.request.use((config) => {
  const stored = localStorage.getItem("kmrl_user");
  if (stored) {
    try {
      const user = JSON.parse(stored);
      if (user?.token) {
        config.headers.Authorization = `Bearer ${user.token}`;
      }
    } catch {
      localStorage.removeItem("kmrl_user");
    }
  }
  return config;
});

export default api;
