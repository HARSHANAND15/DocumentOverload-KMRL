import React from "react";

interface NavbarProps {
  currentPage?: string;
}

const Navbar: React.FC<NavbarProps> = ({ currentPage = "Dashboard" }) => {
  return (
    <>
      <aside className="sidebar">
        <div className="sidebar-brand">
          <div className="kmrl-logo">▦</div>

          <div>
            <div className="brand-title">KMRL</div>
            <div className="brand-subtitle">Doc Intelligence</div>
          </div>

          <div style={{ marginLeft: "auto", opacity: 0.7 }}>‹</div>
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

          <a
            href="/administration"
            className={currentPage === "Administration" ? "active" : ""}
          >
            <span className="sidebar-icon">⚙</span>
            <span>Administration</span>
          </a>
        </nav>

        <div
          style={{
            position: "absolute",
            bottom: 15,
            left: 18,
            right: 18,
            color: "#b9c9df",
            fontSize: 10,
          }}
        >
          ● &nbsp; My Profile
        </div>
      </aside>

      <header className="topbar">
        <div className="breadcrumb">
          KMRL Portal &nbsp;›&nbsp; <strong>{currentPage}</strong>
        </div>

        <div className="top-user">
          <span style={{ fontSize: 16 }}>♧</span>

          <div className="avatar">RK</div>

          <div>
            <div className="user-name">Rajesh Kumar</div>
            <div className="user-role">Admin</div>
          </div>
        </div>
      </header>
    </>
  );
};

export default Navbar;