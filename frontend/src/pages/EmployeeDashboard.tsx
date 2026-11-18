import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import { KMRLDocument } from "../types";
import { documentStore, KMRLNotification } from "../services/documentStore";
import { SolutionModal } from "../components/SolutionModal";

const DEPT_CONFIG: Record<string, { icon: string; color: string; bg: string }> = {
  Maintenance: { icon: "🔧", color: "#d97706", bg: "#fffbeb" },
  Engineering: { icon: "⚡", color: "#2563eb", bg: "#eff6ff" },
  Operations: { icon: "🚆", color: "#059669", bg: "#ecfdf5" },
  HR: { icon: "👥", color: "#7c3aed", bg: "#f5f3ff" },
  Safety: { icon: "🛡️", color: "#dc2626", bg: "#fef2f2" },
  "Signalling & Telecom": { icon: "📡", color: "#0891b2", bg: "#ecfeff" },
};

export default function EmployeeDashboard() {
  const navigate = useNavigate();
  const [documents, setDocuments] = useState<KMRLDocument[]>([]);
  const [notifications, setNotifications] = useState<KMRLNotification[]>([]);
  const [activeDocModal, setActiveDocModal] = useState<KMRLDocument | null>(null);

  const storedUser = localStorage.getItem("kmrl_user");
  const user = storedUser
    ? JSON.parse(storedUser)
    : {
        name: "Priya Nair",
        email: "priya.nair@kmrl.co.in",
        role: "employee",
        department: "Muttom Depot Rolling Stock",
      };

  useEffect(() => {
    setDocuments(documentStore.getDocuments());
    setNotifications(documentStore.getNotifications());

    const unsubscribe = documentStore.subscribe((updated) => {
      setDocuments(updated);
      setNotifications(documentStore.getNotifications());
    });
    return () => unsubscribe();
  }, []);

  const myUploads = documents.filter(
    (doc) =>
      doc.uploader.email.toLowerCase() === user.email.toLowerCase() ||
      doc.uploader.name.toLowerCase().includes("priya") ||
      doc.uploader.role === "employee"
  );

  const pendingCount = myUploads.filter((d) => d.status === "Pending").length;
  const processingCount = myUploads.filter((d) => d.status === "Processing").length;
  const resolvedCount = myUploads.filter((d) => d.status === "Resolved").length;

  return (
    <div className="app-shell">
      <Navbar currentPage="Dashboard" />

      <main className="main-wrapper">
        <section className="page-content">
          <div className="page-container">
            {/* HERO BANNER FOR EMPLOYEE */}
            <div
              style={{
                background: "linear-gradient(135deg, #042f2e 0%, #0d9488 60%, #14b8a6 100%)",
                borderRadius: 16,
                padding: "24px 28px",
                color: "white",
                marginBottom: 24,
                boxShadow: "0 10px 30px -10px rgba(13, 148, 136, 0.4)",
                position: "relative",
                overflow: "hidden",
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  flexWrap: "wrap",
                  gap: 16,
                  position: "relative",
                  zIndex: 1,
                }}
              >
                <div>
                  <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
                    <span
                      style={{
                        background: "rgba(255, 255, 255, 0.2)",
                        color: "#ffffff",
                        padding: "3px 10px",
                        borderRadius: 20,
                        fontSize: 10.5,
                        fontWeight: 800,
                        display: "inline-flex",
                        alignItems: "center",
                        gap: 5,
                      }}
                    >
                      <span>👤</span> KMRL STAFF PORTAL
                    </span>
                    <span
                      style={{
                        background: "rgba(0, 0, 0, 0.2)",
                        padding: "3px 10px",
                        borderRadius: 12,
                        fontSize: 10,
                        color: "#ccfbf1",
                      }}
                    >
                      {user.department || "KMRL Operations"}
                    </span>
                  </div>

                  <h1 style={{ fontSize: 24, fontWeight: 800, margin: 0, letterSpacing: -0.5 }}>
                    Welcome, {user.name}
                  </h1>

                  <p
                    style={{
                      margin: "6px 0 0",
                      fontSize: 12.5,
                      color: "#ccfbf1",
                      maxWidth: 640,
                      lineHeight: 1.5,
                    }}
                  >
                    Upload technical incident reports, track AI categorization across engineering units, and view official administrative resolutions.
                  </p>
                </div>

                <button
                  onClick={() => navigate("/upload")}
                  className="btn-kmrl"
                  style={{
                    background: "white",
                    color: "#0f766e",
                    padding: "10px 20px",
                    borderRadius: 10,
                    fontWeight: 800,
                    boxShadow: "0 4px 14px rgba(0, 0, 0, 0.15)",
                  }}
                >
                  <span>↥</span> Submit New Document →
                </button>
              </div>
            </div>

            {/* STATS */}
            <div className="row g-3 mb-4">
              <div className="col-md-4">
                <div className="kmrl-card stat-card" style={{ borderTop: "3px solid #0d9488" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                    <div>
                      <div className="stat-label">MY SUBMISSIONS</div>
                      <div className="stat-number" style={{ color: "#0f766e" }}>
                        {myUploads.length}
                      </div>
                    </div>
                    <div className="stat-icon" style={{ background: "#ccfbf1", color: "#0f766e" }}>
                      ▢
                    </div>
                  </div>
                  <div className="stat-note" style={{ color: "#0f766e" }}>
                    <span>✓</span> All AI-indexed & routed
                  </div>
                </div>
              </div>

              <div className="col-md-4">
                <div className="kmrl-card stat-card" style={{ borderTop: "3px solid #f59e0b" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                    <div>
                      <div className="stat-label">UNDER REVIEW / PROCESSING</div>
                      <div className="stat-number" style={{ color: "#92400e" }}>
                        {pendingCount + processingCount}
                      </div>
                    </div>
                    <div className="stat-icon" style={{ background: "#fef3c7", color: "#b45309" }}>
                      ⟳
                    </div>
                  </div>
                  <div className="stat-note" style={{ color: "#b45309" }}>
                    <span>⏳</span> {pendingCount} Pending Admin review
                  </div>
                </div>
              </div>

              <div className="col-md-4">
                <div className="kmrl-card stat-card" style={{ borderTop: "3px solid #10b981" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                    <div>
                      <div className="stat-label">RESOLVED & APPROVED</div>
                      <div className="stat-number" style={{ color: "#065f46" }}>
                        {resolvedCount}
                      </div>
                    </div>
                    <div className="stat-icon" style={{ background: "#d1fae5", color: "#065f46" }}>
                      ✓
                    </div>
                  </div>
                  <div className="stat-note" style={{ color: "#065f46" }}>
                    <span>✓</span> Solutions dispatched by Admin
                  </div>
                </div>
              </div>
            </div>

            {/* MAIN GRID */}
            <div className="row g-3">
              <div className="col-lg-8">
                <div className="kmrl-card">
                  <div className="card-header-custom">
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <span>My Submitted Documents</span>
                      <span
                        style={{
                          background: "#f1f5f9",
                          color: "#475569",
                          padding: "2px 8px",
                          borderRadius: 10,
                          fontSize: 10.5,
                          fontWeight: 700,
                        }}
                      >
                        {myUploads.length} files
                      </span>
                    </div>

                    <button
                      onClick={() => navigate("/upload")}
                      style={{
                        background: "none",
                        border: "none",
                        color: "#0d9488",
                        fontSize: 12,
                        fontWeight: 700,
                        cursor: "pointer",
                      }}
                    >
                      + Upload another file
                    </button>
                  </div>

                  {myUploads.length === 0 ? (
                    <div style={{ padding: 48, textAlign: "center", color: "#64748b" }}>
                      <div style={{ fontSize: 36, marginBottom: 8 }}>↥</div>
                      <h5 style={{ fontWeight: 700, color: "#0f172a" }}>No documents submitted yet</h5>
                      <p style={{ fontSize: 12, marginBottom: 14 }}>
                        Upload your first maintenance memo, safety alert, or technical report.
                      </p>
                      <button
                        className="btn-kmrl btn-kmrl-teal"
                        onClick={() => navigate("/upload")}
                      >
                        Upload First Document
                      </button>
                    </div>
                  ) : (
                    <div style={{ overflowX: "auto" }}>
                      <table className="kmrl-table">
                        <thead>
                          <tr>
                            <th>Document Title</th>
                            <th>Auto-Routed Dept</th>
                            <th>AI Mode</th>
                            <th>Status</th>
                            <th>Solution Status</th>
                          </tr>
                        </thead>
                        <tbody>
                          {myUploads.map((doc) => {
                            const isResolved = doc.status === "Resolved";
                            const deptCfg = DEPT_CONFIG[doc.assignedDepartment] || {
                              icon: "🏢",
                              color: "#2563eb",
                              bg: "#eff6ff",
                            };

                            return (
                              <tr key={doc.id}>
                                <td>
                                  <div style={{ fontWeight: 700, color: "#0f172a", fontSize: 12.5 }}>
                                    {doc.title}
                                  </div>
                                  <div style={{ fontSize: 10.5, color: "#64748b", marginTop: 2 }}>
                                    📄 {doc.originalFileName} •{" "}
                                    {new Date(doc.createdAt).toLocaleDateString("en-IN", {
                                      day: "numeric",
                                      month: "short",
                                      year: "numeric",
                                    })}
                                  </div>
                                </td>

                                <td>
                                  <span
                                    style={{
                                      background: deptCfg.bg,
                                      color: deptCfg.color,
                                      padding: "3px 8px",
                                      borderRadius: 6,
                                      fontSize: 11,
                                      fontWeight: 700,
                                      display: "inline-flex",
                                      alignItems: "center",
                                      gap: 4,
                                    }}
                                  >
                                    <span>{deptCfg.icon}</span>
                                    <span>{doc.assignedDepartment}</span>
                                  </span>
                                </td>

                                <td>
                                  <span
                                    style={{
                                      background: doc.mode === "AUTO" ? "#ede9fe" : "#ccfbf1",
                                      color: doc.mode === "AUTO" ? "#6d28d9" : "#0f766e",
                                      padding: "2px 8px",
                                      borderRadius: 12,
                                      fontSize: 10,
                                      fontWeight: 800,
                                    }}
                                  >
                                    {doc.mode === "AUTO" ? "⚡ AUTO" : "✍ MANUAL"}
                                  </span>
                                </td>

                                <td>
                                  <span
                                    className={`kmrl-badge ${
                                      isResolved
                                        ? "badge-completed"
                                        : doc.status === "Processing"
                                        ? "badge-processing"
                                        : "badge-failed"
                                    }`}
                                  >
                                    {isResolved ? "✓ Resolved" : doc.status}
                                  </span>
                                </td>

                                <td>
                                  <button
                                    onClick={() => setActiveDocModal(doc)}
                                    style={{
                                      padding: "6px 12px",
                                      borderRadius: 6,
                                      border: "1px solid",
                                      borderColor: isResolved ? "#86efac" : "#cbd5e1",
                                      background: isResolved ? "#ecfdf5" : "#ffffff",
                                      color: isResolved ? "#065f46" : "#334155",
                                      fontSize: 11,
                                      fontWeight: 700,
                                      cursor: "pointer",
                                      display: "inline-flex",
                                      alignItems: "center",
                                      gap: 5,
                                    }}
                                  >
                                    {isResolved ? "✓ View Solution" : "🔍 View AI Scan"}
                                  </button>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </div>

              {/* Right Col: Notifications & Quick Upload Card */}
              <div className="col-lg-4">
                {/* Upload Quick Box */}
                <div
                  className="kmrl-card mb-3"
                  style={{
                    background: "linear-gradient(135deg, #091a32 0%, #173f78 100%)",
                    color: "white",
                    padding: "20px",
                  }}
                >
                  <div style={{ fontSize: 15, fontWeight: 800, marginBottom: 4 }}>
                    Submit New Operational File
                  </div>
                  <p style={{ fontSize: 11.5, color: "#cbd5e1", lineHeight: 1.5, marginBottom: 14 }}>
                    Drop technical logs, failure memos, or shift rosters for automated AI OCR parsing and immediate department assignment.
                  </p>
                  <button
                    onClick={() => navigate("/upload")}
                    style={{
                      background: "linear-gradient(135deg, #0ea5e9 0%, #0284c7 100%)",
                      color: "white",
                      border: "none",
                      padding: "9px 16px",
                      borderRadius: 8,
                      fontSize: 12,
                      fontWeight: 700,
                      cursor: "pointer",
                      width: "100%",
                      boxShadow: "0 4px 10px rgba(14, 165, 233, 0.3)",
                    }}
                  >
                    Open Upload Scanner →
                  </button>
                </div>

                {/* Notifications Panel */}
                <div className="kmrl-card">
                  <div className="card-header-custom">
                    <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                      <span>Submission Alerts</span>
                      <span
                        style={{
                          background: "#0d9488",
                          color: "white",
                          padding: "1px 7px",
                          borderRadius: 10,
                          fontSize: 10,
                          fontWeight: 800,
                        }}
                      >
                        {notifications.length}
                      </span>
                    </div>

                    <span style={{ fontSize: 10, color: "#64748b" }}>Live Updates</span>
                  </div>

                  <div className="card-body-custom" style={{ padding: "14px 16px" }}>
                    {notifications.map((notif) => (
                      <div
                        key={notif.id}
                        style={{
                          padding: "10px 12px",
                          marginBottom: 10,
                          borderRadius: 8,
                          background:
                            notif.type === "solution_approved"
                              ? "#ecfdf5"
                              : notif.type === "new_upload"
                              ? "#eff6ff"
                              : "#fffbeb",
                          border:
                            notif.type === "solution_approved"
                              ? "1px solid #a7f3d0"
                              : notif.type === "new_upload"
                              ? "1px solid #bfdbfe"
                              : "1px solid #fde68a",
                        }}
                      >
                        <div
                          style={{
                            display: "flex",
                            justifyContent: "space-between",
                            fontSize: 11,
                            fontWeight: 800,
                            color: "#0f172a",
                            marginBottom: 3,
                          }}
                        >
                          <span>{notif.title}</span>
                          <span style={{ fontSize: 9.5, color: "#64748b", fontWeight: 400 }}>
                            {notif.timestamp}
                          </span>
                        </div>
                        <p
                          style={{
                            fontSize: 11,
                            color: "#475569",
                            margin: 0,
                            lineHeight: 1.45,
                          }}
                        >
                          {notif.message}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Detail Modal */}
      <SolutionModal
        document={activeDocModal}
        isOpen={!!activeDocModal}
        onClose={() => setActiveDocModal(null)}
        onUpdate={() => {
          setDocuments(documentStore.getDocuments());
        }}
      />
    </div>
  );
}
