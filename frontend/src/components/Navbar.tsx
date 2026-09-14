import React from "react";
import { useNavigate } from "react-router-dom";

interface NavbarProps {
  currentPage?: string;
}

const Navbar: React.FC<NavbarProps> = ({ currentPage = "Dashboard" }) => {
  const navigate = useNavigate();

  const storedUser = localStorage.getItem("kmrl_user");
  const user = storedUser
    ? JSON.parse(storedUser)
    : { name: "Rajesh Kumar", role: "admin", department: "Operations" };

  const isAdmin = user.role === "admin";
  const initials = user.name
    ? user.name
        .split(" ")
        .map((n: string) => n[0])
        .slice(0, 2)
        .join("")
    : "RK";

  const handleLogout = () => {
    localStorage.removeItem("kmrl_user");
    navigate("/");
  };

  return (
    <>
      <aside className="sidebar">
        <div
          className="sidebar-brand"
          style={{ cursor: "pointer" }}
          onClick={() => navigate("/")}
          title="Return to Public Website"
        >
          <div className="kmrl-logo">▦</div>

          <div>
            <div className="brand-title">KMRL</div>
            <div className="brand-subtitle">Doc Intelligence</div>
          </div>

          <div style={{ marginLeft: "auto", opacity: 0.7 }} title="Home">
            ‹
          </div>
        </div>

        <nav className="sidebar-menu">
          <a
            href="/dashboard"
            className={currentPage === "Dashboard" ? "active" : ""}
          >
            <span className="sidebar-icon">⌂</span>
            <span>Dashboard</span>
          </a>

          <a
            href="/documents"
            className={currentPage === "Documents" ? "active" : ""}
          >
            <span className="sidebar-icon">▢</span>
            <span>Documents</span>
          </a>

          <a
            href="/upload"
            className={currentPage === "Upload Document" ? "active" : ""}
          >
            <span className="sidebar-icon">↥</span>
            <span>Upload Document</span>
          </a>

          <a
            href="/search"
            className={currentPage === "Smart Search" ? "active" : ""}
          >
            <span className="sidebar-icon">⌕</span>
            <span>Smart Search</span>
          </a>

          <a
            href="/notifications"
            className={currentPage === "Notifications" ? "active" : ""}
          >
            <span className="sidebar-icon">♧</span>
            <span>Notifications</span>
            <small
              style={{
                marginLeft: "auto",
                background: "#ff4d4f",
                borderRadius: "50%",
                minWidth: 16,
                height: 16,
                textAlign: "center",
                lineHeight: "16px",
                color: "white",
                fontSize: 9,
              }}
            >
              3
            </small>
          </a>

          {isAdmin ? (
            <a
              href="/administration"
              className={currentPage === "Administration" ? "active" : ""}
            >
              <span className="sidebar-icon">⚙</span>
              <span>Administration</span>
              <small
                style={{
                  marginLeft: "auto",
                  background: "#4338ca",
                  borderRadius: 4,
                  padding: "1px 5px",
                  color: "white",
                  fontSize: 8,
                  fontWeight: 700,
                }}
              >
                ADMIN
              </small>
            </a>
          ) : (
            <div
              style={{
                padding: "8px 14px",
                fontSize: 11,
                color: "#64748b",
                display: "flex",
                alignItems: "center",
                gap: 8,
                opacity: 0.6,
              }}
              title="Admin access required"
            >
              <span className="sidebar-icon">🔒</span>
              <span>Admin (Restricted)</span>
            </div>
          )}
        </nav>

        <div
          style={{
            position: "absolute",
            bottom: 15,
            left: 18,
            right: 18,
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            color: "#b9c9df",
            fontSize: 10,
          }}
        >
          <span style={{ cursor: "pointer" }} onClick={() => navigate("/")}>
            ← Main Website
          </span>
          <span
            style={{ cursor: "pointer", color: "#f87171" }}
            onClick={handleLogout}
            title="Sign out of portal"
          >
            Exit ⎋
          </span>
        </div>
      </aside>

      <header className="topbar">
        <div className="breadcrumb">
          KMRL Portal &nbsp;›&nbsp; <strong>{currentPage}</strong>
        </div>

        <div className="top-user">
          <span style={{ fontSize: 16 }}>♧</span>

          <div
            className="avatar"
            style={{
              background: isAdmin ? undefined : "#0d9488",
            }}
          >
            {initials}
          </div>

          <div>
            <div className="user-name">{user.name}</div>
            <div
              className="user-role"
              style={{
                background: isAdmin ? "#2563eb" : "#0f766e",
                color: "white",
                padding: "2px 8px",
                borderRadius: 4,
                fontSize: 9,
                fontWeight: 700,
                display: "inline-block",
              }}
            >
              {isAdmin ? "Admin" : "Employee"}
            </div>
          </div>
        </div>
      </header>
    </>
  );
};

export default Navbar;