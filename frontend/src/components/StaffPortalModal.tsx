import { useEffect } from "react";
import { useNavigate } from "react-router-dom";

interface StaffPortalModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const StaffPortalModal = ({ isOpen, onClose }: StaffPortalModalProps) => {
  const navigate = useNavigate();

  // Close on Escape key press
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    if (isOpen) {
      document.body.style.overflow = "hidden";
      window.addEventListener("keydown", handleKeyDown);
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSelectRole = (role: "admin" | "employee") => {
    onClose();
    navigate(`/login?role=${role}`);
  };

  const handleDirectDemoLogin = (role: "admin" | "employee") => {
    const userData =
      role === "admin"
        ? {
            id: "1",
            name: "Rajesh Kumar",
            email: "rajesh.kumar@kmrl.co.in",
            role: "admin",
            department: "Operations & Administration",
          }
        : {
            id: "2",
            name: "Priya Nair",
            email: "priya.nair@kmrl.co.in",
            role: "staff",
            department: "Safety & QA Operations",
          };

    localStorage.setItem("kmrl_user", JSON.stringify(userData));
    onClose();
    navigate("/dashboard");
  };

  return (
    <div className="staff-modal-overlay" onClick={onClose}>
      <div
        className="staff-modal-dialog"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="staff-modal-title"
      >
        {/* Modal Header */}
        <div className="staff-modal-header">
          <div className="staff-modal-brand">
            <div className="staff-modal-logo">
              <svg width="18" height="18" viewBox="0 0 16 16" fill="none">
                <rect x="1" y="1" width="6" height="6" rx="1" fill="#00d2b4" />
                <rect x="9" y="1" width="6" height="6" rx="1" fill="#3b82f6" />
                <rect x="1" y="9" width="6" height="6" rx="1" fill="#3b82f6" />
                <rect x="9" y="9" width="6" height="6" rx="1" fill="#00d2b4" />
              </svg>
            </div>
            <div>
              <span className="staff-modal-pill">KOCHI METRO RAIL LIMITED</span>
              <h2 id="staff-modal-title" className="staff-modal-title">
                Staff & Management Portal
              </h2>
            </div>
          </div>
          <button
            type="button"
            className="staff-modal-close-btn"
            onClick={onClose}
            aria-label="Close modal"
          >
            ✕
          </button>
        </div>

        <p className="staff-modal-desc">
          Select your designated portal to access the KMRL Document Intelligence System.
        </p>

        {/* Portal Cards */}
        <div className="portal-cards-grid">
          {/* Admin Card */}
          <div className="portal-card portal-card-admin">
            <div className="portal-card-badge admin-badge">
              <span className="badge-dot admin-dot" />
              SYSTEM ADMINISTRATOR
            </div>

            <div className="portal-card-icon-wrap admin-icon-wrap">
              <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                <circle cx="12" cy="11" r="3" />
                <path d="M12 14v3" />
              </svg>
            </div>

            <h3 className="portal-card-title">Admin Portal</h3>
            <p className="portal-card-sub">
              For IT administrators, department heads & executive management.
            </p>

            <ul className="portal-card-features">
              <li>
                <span className="feat-check">✓</span>
                User management & RBAC permissions
              </li>
              <li>
                <span className="feat-check">✓</span>
                Security logs, audit trails & telemetry
              </li>
              <li>
                <span className="feat-check">✓</span>
                AI classification & model governance
              </li>
            </ul>

            <div className="portal-card-actions">
              <button
                type="button"
                className="portal-action-btn admin-action-btn"
                onClick={() => handleSelectRole("admin")}
              >
                Sign In as Admin
                <span className="btn-arrow">→</span>
              </button>
              <button
                type="button"
                className="portal-demo-btn"
                onClick={() => handleDirectDemoLogin("admin")}
                title="Instant login with Admin credentials without password prompt"
              >
                ⚡ Instant Demo Login
              </button>
            </div>
          </div>

          {/* Employee Card */}
          <div className="portal-card portal-card-employee">
            <div className="portal-card-badge employee-badge">
              <span className="badge-dot employee-dot" />
              KMRL EMPLOYEE / STAFF
            </div>

            <div className="portal-card-icon-wrap employee-icon-wrap">
              <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                <circle cx="12" cy="7" r="4" />
                <path d="M16 11l2 2 4-4" />
              </svg>
            </div>

            <h3 className="portal-card-title">Employee Portal</h3>
            <p className="portal-card-sub">
              For operational staff, station engineers, QA & departmental teams.
            </p>

            <ul className="portal-card-features">
              <li>
                <span className="feat-check">✓</span>
                Semantic search across 4,200+ KMRL documents
              </li>
              <li>
                <span className="feat-check">✓</span>
                Document upload with AI auto-tagging
              </li>
              <li>
                <span className="feat-check">✓</span>
                Department notices, manuals & safety reports
              </li>
            </ul>

            <div className="portal-card-actions">
              <button
                type="button"
                className="portal-action-btn employee-action-btn"
                onClick={() => handleSelectRole("employee")}
              >
                Sign In as Employee
                <span className="btn-arrow">→</span>
              </button>
              <button
                type="button"
                className="portal-demo-btn"
                onClick={() => handleDirectDemoLogin("employee")}
                title="Instant login with Employee credentials without password prompt"
              >
                ⚡ Instant Demo Login
              </button>
            </div>
          </div>
        </div>

        {/* Modal Footer Note */}
        <div className="staff-modal-footer">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
            <path d="M7 11V7a5 5 0 0 1 10 0v4" />
          </svg>
          <span>
            Protected by KMRL Single Sign-On & TLS 1.3 encryption. Unauthorized access is prohibited.
          </span>
        </div>
      </div>
    </div>
  );
};

export default StaffPortalModal;
