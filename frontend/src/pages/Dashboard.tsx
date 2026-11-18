import { useState, useEffect } from "react";
import AdminDashboard from "./AdminDashboard";
import EmployeeDashboard from "./EmployeeDashboard";

export default function Dashboard() {
  const [currentUserRole, setCurrentUserRole] = useState<"admin" | "employee">(() => {
    const stored = localStorage.getItem("kmrl_user");
    if (stored) {
      try {
        const u = JSON.parse(stored);
        if (u.role === "admin") return "admin";
        if (u.role === "employee" || u.role === "staff") return "employee";
      } catch (e) {
        console.error(e);
      }
    }
    return "admin"; // Default to admin
  });

  useEffect(() => {
    const handleStorageChange = () => {
      const stored = localStorage.getItem("kmrl_user");
      if (stored) {
        try {
          const u = JSON.parse(stored);
          setCurrentUserRole(u.role === "admin" ? "admin" : "employee");
        } catch {}
      }
    };
    window.addEventListener("storage", handleStorageChange);
    return () => window.removeEventListener("storage", handleStorageChange);
  }, []);

  return currentUserRole === "admin" ? <AdminDashboard /> : <EmployeeDashboard />;
}