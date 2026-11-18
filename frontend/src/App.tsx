import { BrowserRouter, Routes, Route } from "react-router-dom";

import LandingPage from "./pages/LandingPage";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import AdminDashboard from "./pages/AdminDashboard";
import EmployeeDashboard from "./pages/EmployeeDashboard";
import DepartmentDetail from "./pages/DepartmentDetail";
import Documents from "./pages/Documents";
import UploadDocument from "./pages/UploadDocument";
import SmartSearch from "./pages/SmartSearch";
import Notifications from "./pages/Notifications";
import Administration from "./pages/Administration";

import "./styles/index.css";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Landing Page (Preserved unchanged) */}
        <Route path="/" element={<LandingPage />} />

        {/* Role-based Login */}
        <Route path="/login" element={<Login />} />

        {/* Dynamic Role-based Dashboard */}
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/admin-dashboard" element={<AdminDashboard />} />
        <Route path="/employee-dashboard" element={<EmployeeDashboard />} />

        {/* Department Detail Drill-down Page */}
        <Route path="/departments/:deptName" element={<DepartmentDetail />} />

        {/* Documents Registry */}
        <Route path="/documents" element={<Documents />} />

        {/* Drag & Drop Upload & AI Scanner */}
        <Route path="/upload" element={<UploadDocument />} />

        {/* Smart Search & Notifications */}
        <Route path="/search" element={<SmartSearch />} />
        <Route path="/notifications" element={<Notifications />} />
        <Route path="/administration" element={<Administration />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;