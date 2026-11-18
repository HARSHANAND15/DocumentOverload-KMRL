import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { KMRLDepartment } from "../types";
import { useAuth } from "../context/AuthContext";

interface NavbarProps {
  currentPage?: string;
}

const DEPARTMENTS: KMRLDepartment[] = [
  "Maintenance",
  "Engineering",
  "Operations",
  "HR",
  "Safety",
  "Signalling & Telecom",
];

const Navbar: React.FC<NavbarProps> = ({ currentPage = "Dashboard" }) => {
  const navigate = useNavigate();
  const { user, logoutUser } = useAuth();
  const [showDepts, setShowDepts] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const currentUser = user || {
    name: "KMRL User",
    role: "employee" as const,
    department: "Operations",
  };

  const isAdmin = currentUser.role === "admin";
  const initials = currentUser.name
    ? currentUser.name
        .split(" ")
        .map((n: string) => n[0])
        .slice(0, 2)
        .join("")
    : "RK";

  const handleLogout = () => {
    logoutUser();
    navigate("/");
  };

  const closeSidebar = () => {
    setIsSidebarOpen(false);
  };

  return (
    <>
      {/* Sidebar Backdrop Overlay */}
      <div
        className={`sidebar-overlay ${isSidebarOpen ? "active" : ""}`}
        onClick={closeSidebar}
        title="Click to close menu"
      />

      {/* Sidebar Drawer */}
      <aside className={`sidebar ${isSidebarOpen ? "sidebar-open" : ""}`}>
        <div className="sidebar-brand">
          <div
            className="sidebar-brand-left"
            onClick={() => {
              closeSidebar();
              navigate("/");
            }}
            title="Return to Main Portal"
          >
            <div className="kmrl-logo-wrap">
              <span>▦</span>
            </div>

            <div className="brand-text">
              <div className="brand-title">KMRL</div>
              <div className="brand-subtitle">DOC INTELLIGENCE</div>
            </div>
          </div>

          <button
            type="button"
            className="sidebar-close-btn"
            onClick={closeSidebar}
            title="Close navigation menu"
            aria-label="Close navigation menu"
          >
            ✕
          </button>
        </div>

        <nav className="sidebar-menu">
          <div className="sidebar-section-title">Core Workspace</div>

          <Link
            to="/dashboard"
            className={currentPage === "Dashboard" ? "active" : ""}
            onClick={closeSidebar}
          >
            <span className="sidebar-icon">⌂</span>
            <span>Dashboard</span>
          </Link>

          <Link
            to="/upload"
            className={currentPage === "Upload Document" ? "active" : ""}
            onClick={closeSidebar}
          >
            <span className="sidebar-icon">↥</span>
            <span>Upload & AI Scan</span>
          </Link>

          <Link
            to="/documents"
            className={currentPage === "Documents" ? "active" : ""}
            onClick={closeSidebar}
          >
            <span className="sidebar-icon">▢</span>
            <span>All Documents</span>
          </Link>

          <div className="sidebar-section-title" style={{ marginTop: 14 }}>
            Departments
          </div>

          {/* Collapsible Departments dropdown */}
          <div>
            <div
              className={`sidebar-nav-item ${showDepts ? "active" : ""}`}
              onClick={() => setShowDepts(!showDepts)}
              style={{ cursor: "pointer" }}
            >
              <span className="sidebar-icon">🏢</span>
              <span>All 6 Units</span>
              <span style={{ marginLeft: "auto", fontSize: 10, opacity: 0.7 }}>
                {showDepts ? "▲" : "▼"}
              </span>
            </div>

            {showDepts && (
              <div
                style={{
                  paddingLeft: 32,
                  paddingRight: 8,
                  display: "flex",
                  flexDirection: "column",
                  gap: 3,
                  marginTop: 3,
                  marginBottom: 8,
                }}
              >
                {DEPARTMENTS.map((d) => (
                  <Link
                    key={d}
                    to={`/departments/${encodeURIComponent(d)}`}
                    onClick={closeSidebar}
                    style={{
                      fontSize: 12.5,
                      color: "#94a3b8",
                      textDecoration: "none",
                      padding: "6px 12px",
                      borderRadius: 6,
                      display: "block",
                      transition: "all 0.15s",
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.color = "#38bdf8";
                      e.currentTarget.style.background = "rgba(255,255,255,0.07)";
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.color = "#94a3b8";
                      e.currentTarget.style.background = "transparent";
                    }}
                  >
                    • {d}
                  </Link>
                ))}
              </div>
            )}
          </div>

          <div className="sidebar-section-title" style={{ marginTop: 14 }}>
            System Tools
          </div>

          <Link
            to="/search"
            className={currentPage === "Smart Search" ? "active" : ""}
            onClick={closeSidebar}
          >
            <span className="sidebar-icon">⌕</span>
            <span>Smart Search</span>
          </Link>

          <Link
            to="/notifications"
            className={currentPage === "Notifications" ? "active" : ""}
            onClick={closeSidebar}
          >
            <span className="sidebar-icon">♧</span>
            <span>Notifications</span>
            <small
              style={{
                marginLeft: "auto",
                background: "#ef4444",
                borderRadius: "50%",
                minWidth: 18,
                height: 18,
                textAlign: "center",
                lineHeight: "18px",
                color: "white",
                fontSize: 10,
                fontWeight: 700,
              }}
            >
              3
            </small>
          </Link>

          {isAdmin ? (
            <Link
              to="/administration"
              className={currentPage === "Administration" ? "active" : ""}
              onClick={closeSidebar}
            >
              <span className="sidebar-icon">⚙</span>
              <span>Administration</span>
              <small
                style={{
                  marginLeft: "auto",
                  background: "#3b82f6",
                  borderRadius: 4,
                  padding: "2px 6px",
                  color: "white",
                  fontSize: 9,
                  fontWeight: 800,
                  letterSpacing: 0.5,
                }}
              >
                ADMIN
              </small>
            </Link>
          ) : (
            <div
              style={{
                padding: "10px 14px",
                fontSize: 12,
                color: "#64748b",
                display: "flex",
                alignItems: "center",
                gap: 10,
                opacity: 0.6,
              }}
              title="Admin access required"
            >
              <span className="sidebar-icon">🔒</span>
              <span>Admin (Restricted)</span>
            </div>
          )}
        </nav>

        {/* Sidebar Footer */}
        <div className="sidebar-footer">
          <span
            style={{ cursor: "pointer", fontSize: 12, color: "#94a3b8" }}
            onClick={() => {
              closeSidebar();
              navigate("/");
            }}
          >
            ← Public Site
          </span>
          <span
            style={{ cursor: "pointer", fontSize: 12, color: "#f87171", fontWeight: 700 }}
            onClick={() => {
              closeSidebar();
              handleLogout();
            }}
            title="Sign out of portal"
          >
            Logout ⎋
          </span>
        </div>
      </aside>

      {/* Topbar */}
      <header className="topbar">
        <div className="topbar-left">
          {/* Three Lines (Hamburger Menu) Toggle Button */}
          <button
            type="button"
            className="sidebar-toggle-btn"
            onClick={() => setIsSidebarOpen((prev) => !prev)}
            title="Toggle Navigation Menu (3 lines)"
            aria-label="Toggle Navigation Menu"
          >
            <span className="hamburger-bar" />
            <span className="hamburger-bar" />
            <span className="hamburger-bar" />
          </button>

          {/* KMRL Topbar Brand Header */}
          <div
            className="topbar-kmrl-brand"
            onClick={() => navigate("/")}
            title="KMRL Document Intelligence"
          >
            <div className="kmrl-logo-wrap" style={{ width: 36, height: 36, fontSize: 15 }}>
              <span>▦</span>
            </div>
            <div style={{ display: "flex", flexDirection: "column" }}>
              <span style={{ fontSize: 13.5, fontWeight: 800, color: "#091a32", lineHeight: 1.15 }}>
                KMRL
              </span>
              <span style={{ fontSize: 9.5, fontWeight: 700, color: "#0284c7", letterSpacing: 0.4 }}>
                INTELLIGENCE
              </span>
            </div>
          </div>

          <div className="breadcrumb">
            KMRL Portal &nbsp;›&nbsp; <strong>{currentPage}</strong>
          </div>
        </div>

        {/* Center: Active Console Badge */}
        <div className="topbar-role-switcher">
          <div
            className={`topbar-role-btn ${isAdmin ? "active-admin" : "active-employee"}`}
            style={{ cursor: "default" }}
          >
            {isAdmin ? "🛡️ Admin Console" : "👤 Employee Workspace"}
          </div>
        </div>

        <div className="topbar-right">
          {/* AI Status Chip */}
          <div className="ai-engine-status" title="Groq LLM Engine Connected">
            <span className="pulse-dot" />
            <span>AI: Groq LLaMA 3.3</span>
          </div>

          <div className="top-user">
            <div
              className="avatar"
              style={{
                background: isAdmin
                  ? "linear-gradient(135deg, #1d4ed8 0%, #0f172a 100%)"
                  : "linear-gradient(135deg, #0d9488 0%, #0f172a 100%)",
              }}
            >
              {initials}
            </div>

            <div className="user-info">
              <div className="user-name">{currentUser.name}</div>
              <div
                className="user-role-badge"
                style={{ color: isAdmin ? "#2563eb" : "#0d9488" }}
              >
                {isAdmin ? "Chief Administrator" : "Staff Member"}
              </div>
            </div>
          </div>
        </div>
      </header>
    </>
  );
};

export default Navbar;
