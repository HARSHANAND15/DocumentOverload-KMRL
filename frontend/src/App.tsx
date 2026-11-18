import { BrowserRouter, Routes, Route } from "react-router-dom";

import LandingPage from "./pages/LandingPage";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import AdminDashboard from "./pages/AdminDashboard";
import EmployeeDashboard from "./pages/EmployeeDashboard";
import DepartmentDetail from "./pages/DepartmentDetail";
import Documents from "./pages/Documents";
import UploadDocument from "./pages/UploadDocument";
import SmartSearch from "./pages/SmartSearch";
import Notifications from "./pages/Notifications";
import Administration from "./pages/Administration";
import ProtectedRoute from "./components/ProtectedRoute";
import { UserRole } from "./types";

import "./styles/index.css";

function App() {
  const protectedPage = (page: React.ReactNode, allowedRoles?: UserRole[]) => (
    <ProtectedRoute allowedRoles={allowedRoles}>{page}</ProtectedRoute>
  );

  return (
    <BrowserRouter>
      <Routes>
        {/* Landing Page (Preserved unchanged) */}
        <Route path="/" element={<LandingPage />} />

        {/* Role-based Login */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Dynamic Role-based Dashboard */}
        <Route path="/dashboard" element={protectedPage(<Dashboard />)} />
        <Route path="/admin-dashboard" element={protectedPage(<AdminDashboard />, ["admin"])} />
        <Route path="/employee-dashboard" element={protectedPage(<EmployeeDashboard />, ["employee", "staff"])} />

        {/* Department Detail Drill-down Page */}
        <Route path="/departments/:deptName" element={protectedPage(<DepartmentDetail />, ["admin"])} />

        {/* Documents Registry */}
        <Route path="/documents" element={protectedPage(<Documents />)} />

        {/* Drag & Drop Upload & AI Scanner */}
        <Route path="/upload" element={protectedPage(<UploadDocument />)} />

        {/* Smart Search & Notifications */}
        <Route path="/search" element={protectedPage(<SmartSearch />)} />
        <Route path="/notifications" element={protectedPage(<Notifications />)} />
        <Route path="/administration" element={protectedPage(<Administration />, ["admin"])} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
