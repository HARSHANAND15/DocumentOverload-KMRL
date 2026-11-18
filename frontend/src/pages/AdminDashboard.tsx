import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import { KMRLDocument, KMRLDepartment, KMRLDocumentStatus } from "../types";
import { documentStore } from "../services/documentStore";
import { SolutionModal } from "../components/SolutionModal";

const DEPT_CONFIG: Record<
  string,
  { icon: string; color: string; bg: string; border: string }
> = {
  All: { icon: "🏢", color: "#1d4ed8", bg: "#eff6ff", border: "#bfdbfe" },
  Maintenance: { icon: "🔧", color: "#d97706", bg: "#fffbeb", border: "#fde68a" },
  Engineering: { icon: "⚡", color: "#2563eb", bg: "#eff6ff", border: "#bfdbfe" },
  Operations: { icon: "🚆", color: "#059669", bg: "#ecfdf5", border: "#a7f3d0" },
  HR: { icon: "👥", color: "#7c3aed", bg: "#f5f3ff", border: "#ddd6fe" },
  Safety: { icon: "🛡️", color: "#dc2626", bg: "#fef2f2", border: "#fecaca" },
  "Signalling & Telecom": { icon: "📡", color: "#0891b2", bg: "#ecfeff", border: "#a5f3fc" },
};

const DEPARTMENTS: (KMRLDepartment | "All")[] = [
  "All",
  "Maintenance",
  "Engineering",
  "Operations",
  "HR",
  "Safety",
  "Signalling & Telecom",
];

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [documents, setDocuments] = useState<KMRLDocument[]>([]);
  const [selectedDept, setSelectedDept] = useState<KMRLDepartment | "All">("All");
  const [selectedStatus, setSelectedStatus] = useState<KMRLDocumentStatus | "All">("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [activeModalDoc, setActiveModalDoc] = useState<KMRLDocument | null>(null);

  useEffect(() => {
    setDocuments(documentStore.getDocuments());
    const unsubscribe = documentStore.subscribe((updated) => {
      setDocuments(updated);
    });
    return () => unsubscribe();
  }, []);

  const filteredDocs = documents.filter((doc) => {
    const matchesDept =
      selectedDept === "All" || doc.assignedDepartment === selectedDept;
    const matchesStatus =
      selectedStatus === "All" || doc.status === selectedStatus;
    const matchesSearch =
      doc.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      doc.originalFileName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      doc.uploader.name.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesDept && matchesStatus && matchesSearch;
  });

  const totalCount = documents.length;
  const pendingCount = documents.filter((d) => d.status === "Pending").length;
  const processingCount = documents.filter((d) => d.status === "Processing").length;
  const resolvedCount = documents.filter((d) => d.status === "Resolved").length;
  const autoModeCount = documents.filter((d) => d.mode === "AUTO").length;
  const clearanceRate = totalCount > 0 ? Math.round((resolvedCount / totalCount) * 100) : 0;

  const departmentStats = documentStore.getDepartmentStats();

  return (
    <div className="app-shell">
      <Navbar currentPage="Dashboard" />

      <main className="main-wrapper">
        <section className="page-content">
          <div className="page-container">
            {/* HERO BANNER */}
            <div
              style={{
                background: "linear-gradient(135deg, #091a32 0%, #173f78 60%, #1e4b8f 100%)",
                borderRadius: 16,
                padding: "24px 28px",
                color: "white",
                marginBottom: 24,
                boxShadow: "0 10px 30px -10px rgba(9, 26, 50, 0.4)",
                position: "relative",
                overflow: "hidden",
              }}
            >
              {/* Background ambient ring */}
              <div
                style={{
                  position: "absolute",
                  right: -60,
                  top: -60,
                  width: 280,
                  height: 280,
                  borderRadius: "50%",
                  background: "radial-gradient(circle, rgba(56, 189, 248, 0.15) 0%, transparent 70%)",
                  pointerEvents: "none",
                }}
              />

              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  flexWrap: "wrap",
                  gap: 18,
                  position: "relative",
                  zIndex: 1,
                }}
              >
                <div>
                  <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
                    <span
                      style={{
                        background: "rgba(56, 189, 248, 0.18)",
                        color: "#38bdf8",
                        border: "1px solid rgba(56, 189, 248, 0.35)",
                        padding: "3px 10px",
                        borderRadius: 20,
                        fontSize: 10.5,
                        fontWeight: 800,
                        letterSpacing: 0.5,
                        display: "inline-flex",
                        alignItems: "center",
                        gap: 5,
                      }}
                    >
                      <span className="pulse-dot" style={{ width: 6, height: 6 }} />
                      AUTONOMOUS OCR & LLM ENGINE
                    </span>

                    <span
                      style={{
                        background: "rgba(255, 255, 255, 0.12)",
                        padding: "3px 8px",
                        borderRadius: 12,
                        fontSize: 10,
                        color: "#cbd5e1",
                      }}
                    >
                      KMRL PS-079
                    </span>
                  </div>

                  <h1 style={{ fontSize: 24, fontWeight: 800, margin: 0, letterSpacing: -0.5 }}>
                    KMRL Document Intelligence Console
                  </h1>

                  <p
                    style={{
                      margin: "6px 0 0",
                      fontSize: 12.5,
                      color: "#b9cce5",
                      maxWidth: 680,
                      lineHeight: 1.5,
                    }}
                  >
                    Automated document scanning, departmental categorization, and dual-mode AI resolution management across all 6 Kochi Metro Rail operating units.
                  </p>
                </div>

                <div style={{ display: "flex", gap: 10 }}>
                  <button
                    onClick={() => navigate("/upload")}
                    className="btn-kmrl"
                    style={{
                      background: "linear-gradient(135deg, #0ea5e9 0%, #0284c7 100%)",
                      padding: "10px 18px",
                      borderRadius: 10,
                      boxShadow: "0 4px 14px rgba(14, 165, 233, 0.4)",
                    }}
                  >
                    <span>↥</span> Upload & AI Scan Document
                  </button>

                  <button
                    onClick={() => navigate("/search")}
                    style={{
                      background: "rgba(255, 255, 255, 0.1)",
                      border: "1px solid rgba(255, 255, 255, 0.2)",
                      color: "white",
                      padding: "10px 16px",
                      borderRadius: 10,
                      fontSize: 12,
                      fontWeight: 700,
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      gap: 6,
                    }}
                  >
                    <span>⌕</span> Smart Search
                  </button>
                </div>
              </div>
            </div>

            {/* KPI STATS CARDS */}
            <div className="row g-3 mb-4">
              {/* Card 1: Total Documents */}
              <div className="col-md-3 col-sm-6">
                <div className="kmrl-card stat-card" style={{ borderTop: "3px solid #3b82f6" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                    <div>
                      <div className="stat-label">TOTAL DOCUMENTS</div>
                      <div className="stat-number" style={{ color: "#1e3a8a" }}>
                        {totalCount}
                      </div>
                    </div>
                    <div className="stat-icon" style={{ background: "#eff6ff", color: "#2563eb" }}>
                      ▢
                    </div>
                  </div>
                  <div className="stat-note" style={{ color: "#0284c7" }}>
                    <span>⚡</span> {autoModeCount} in AUTO Mode ({Math.round((autoModeCount / (totalCount || 1)) * 100)}%)
                  </div>
                </div>
              </div>

              {/* Card 2: Pending Approval */}
              <div className="col-md-3 col-sm-6">
                <div className="kmrl-card stat-card" style={{ borderTop: "3px solid #ef4444" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                    <div>
                      <div className="stat-label">PENDING REVIEW</div>
                      <div className="stat-number" style={{ color: "#991b1b" }}>
                        {pendingCount}
                      </div>
                    </div>
                    <div className="stat-icon" style={{ background: "#fef2f2", color: "#dc2626" }}>
                      △
                    </div>
                  </div>
                  <div className="stat-note" style={{ color: "#dc2626" }}>
                    <span>⚠️</span> Requires Admin Decision
                  </div>
                </div>
              </div>

              {/* Card 3: Processing */}
              <div className="col-md-3 col-sm-6">
                <div className="kmrl-card stat-card" style={{ borderTop: "3px solid #f59e0b" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                    <div>
                      <div className="stat-label">UNDER INVESTIGATION</div>
                      <div className="stat-number" style={{ color: "#92400e" }}>
                        {processingCount}
                      </div>
                    </div>
                    <div className="stat-icon" style={{ background: "#fffbeb", color: "#d97706" }}>
                      ⟳
                    </div>
                  </div>
                  <div className="stat-note" style={{ color: "#b45309" }}>
                    <span>⏳</span> Active Department Work
                  </div>
                </div>
              </div>

              {/* Card 4: Resolved */}
              <div className="col-md-3 col-sm-6">
                <div className="kmrl-card stat-card" style={{ borderTop: "3px solid #10b981" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                    <div>
                      <div className="stat-label">RESOLVED & DISPATCHED</div>
                      <div className="stat-number" style={{ color: "#065f46" }}>
                        {resolvedCount}
                      </div>
                    </div>
                    <div className="stat-icon" style={{ background: "#ecfdf5", color: "#059669" }}>
                      ✓
                    </div>
                  </div>
                  <div className="stat-note" style={{ color: "#059669" }}>
                    <span>🎯</span> {clearanceRate}% Clearance Rate
                  </div>
                </div>
              </div>
            </div>

            {/* DEPARTMENT DISTRIBUTION OVERVIEW */}
            <div className="kmrl-card mb-4" style={{ padding: "18px 22px" }}>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: 14,
                }}
              >
                <div>
                  <div style={{ fontSize: 13.5, fontWeight: 800, color: "#0f172a" }}>
                    Department Operational Health & Resolution Tracking
                  </div>
                  <div style={{ fontSize: 11, color: "#64748b" }}>
                    Click any card to filter documents or view department drill-down
                  </div>
                </div>

                <span style={{ fontSize: 11, fontWeight: 700, color: "#2563eb" }}>
                  6 Registered Departments
                </span>
              </div>

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(175px, 1fr))",
                  gap: 12,
                }}
              >
                {departmentStats.map((dept) => {
                  const cfg = DEPT_CONFIG[dept.name] || DEPT_CONFIG.All;
                  const isSelected = selectedDept === dept.name;
                  const pct = dept.total > 0 ? Math.round((dept.resolved / dept.total) * 100) : 0;

                  return (
                    <div
                      key={dept.name}
                      onClick={() => setSelectedDept(dept.name as KMRLDepartment)}
                      style={{
                        background: isSelected ? "#eff6ff" : "#f8fafc",
                        border: isSelected ? "2px solid #2563eb" : "1px solid #e2e8f0",
                        padding: "12px 14px",
                        borderRadius: 10,
                        cursor: "pointer",
                        transition: "all 0.18s ease",
                        boxShadow: isSelected ? "0 4px 12px rgba(37, 99, 235, 0.15)" : "none",
                      }}
                    >
                      <div
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                          marginBottom: 8,
                        }}
                      >
                        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                          <span style={{ fontSize: 16 }}>{cfg.icon}</span>
                          <strong style={{ fontSize: 12, color: "#0f172a" }}>
                            {dept.name}
                          </strong>
                        </div>

                        <span
                          onClick={(e) => {
                            e.stopPropagation();
                            navigate(`/departments/${encodeURIComponent(dept.name)}`);
                          }}
                          title="Open Department Detail Drill-Down"
                          style={{
                            fontSize: 10,
                            color: "#2563eb",
                            background: "rgba(37, 99, 235, 0.08)",
                            padding: "2px 6px",
                            borderRadius: 4,
                            fontWeight: 700,
                          }}
                        >
                          ↗
                        </span>
                      </div>

                      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, marginBottom: 6 }}>
                        <span style={{ color: "#64748b" }}>
                          Total: <b style={{ color: "#0f172a" }}>{dept.total}</b>
                        </span>
                        <span style={{ color: dept.pending > 0 ? "#dc2626" : "#059669", fontWeight: 700 }}>
                          {dept.pending > 0 ? `${dept.pending} Pending` : "✓ All Cleared"}
                        </span>
                      </div>

                      {/* Mini progress bar */}
                      <div
                        style={{
                          height: 5,
                          background: "#e2e8f0",
                          borderRadius: 6,
                          overflow: "hidden",
                        }}
                      >
                        <div
                          style={{
                            height: "100%",
                            width: `${pct}%`,
                            background: pct === 100 ? "#10b981" : "#2563eb",
                            borderRadius: 6,
                          }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* DEPARTMENT TABS & SEARCH / FILTER BAR */}
            <div className="kmrl-card mb-4" style={{ padding: "16px 20px" }}>
              {/* Department Tabs */}
              <div
                style={{
                  display: "flex",
                  gap: 8,
                  overflowX: "auto",
                  paddingBottom: 10,
                  borderBottom: "1px solid #f1f5f9",
                  marginBottom: 14,
                }}
              >
                {DEPARTMENTS.map((dept) => {
                  const isSelected = selectedDept === dept;
                  const cfg = DEPT_CONFIG[dept] || DEPT_CONFIG.All;
                  const count =
                    dept === "All"
                      ? documents.length
                      : documents.filter((d) => d.assignedDepartment === dept).length;

                  return (
                    <button
                      key={dept}
                      type="button"
                      onClick={() => setSelectedDept(dept)}
                      style={{
                        padding: "7px 14px",
                        borderRadius: 20,
                        border: "1px solid",
                        borderColor: isSelected ? "#1d4ed8" : "#e2e8f0",
                        fontSize: 11.5,
                        fontWeight: isSelected ? 800 : 600,
                        cursor: "pointer",
                        whiteSpace: "nowrap",
                        background: isSelected
                          ? "linear-gradient(135deg, #1d4ed8 0%, #1e40af 100%)"
                          : "#ffffff",
                        color: isSelected ? "#ffffff" : "#475569",
                        boxShadow: isSelected
                          ? "0 2px 6px rgba(29, 78, 216, 0.25)"
                          : "none",
                        transition: "all 0.15s ease",
                        display: "flex",
                        alignItems: "center",
                        gap: 6,
                      }}
                    >
                      <span>{cfg.icon}</span>
                      <span>{dept === "All" ? "All Units" : dept}</span>
                      <span
                        style={{
                          background: isSelected
                            ? "rgba(255, 255, 255, 0.25)"
                            : "#f1f5f9",
                          color: isSelected ? "#ffffff" : "#64748b",
                          padding: "1px 6px",
                          borderRadius: 10,
                          fontSize: 10,
                        }}
                      >
                        {count}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Search Box & Status Filter */}
              <div
                style={{
                  display: "flex",
                  gap: 14,
                  justifyContent: "space-between",
                  flexWrap: "wrap",
                  alignItems: "center",
                }}
              >
                <div style={{ flex: 1, minWidth: 280, position: "relative" }}>
                  <span
                    style={{
                      position: "absolute",
                      left: 14,
                      top: "50%",
                      transform: "translateY(-50%)",
                      color: "#94a3b8",
                      fontSize: 14,
                    }}
                  >
                    ⌕
                  </span>
                  <input
                    type="text"
                    placeholder="Search documents by title, file, uploader or problem keywords..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    style={{
                      width: "100%",
                      height: 40,
                      padding: "0 14px 0 38px",
                      borderRadius: 8,
                      border: "1px solid #cbd5e1",
                      fontSize: 12,
                      background: "#ffffff",
                    }}
                  />
                </div>

                <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
                  <span style={{ fontSize: 11.5, color: "#64748b", fontWeight: 700 }}>
                    Filter Status:
                  </span>
                  {(["All", "Pending", "Processing", "Resolved"] as const).map((status) => {
                    const isSel = selectedStatus === status;
                    return (
                      <button
                        key={status}
                        type="button"
                        onClick={() => setSelectedStatus(status)}
                        style={{
                          padding: "6px 12px",
                          borderRadius: 6,
                          border: "1px solid",
                          borderColor: isSel ? "#2563eb" : "#cbd5e1",
                          background: isSel ? "#eff6ff" : "#ffffff",
                          color: isSel ? "#1d4ed8" : "#475569",
                          fontSize: 11,
                          fontWeight: isSel ? 700 : 500,
                          cursor: "pointer",
                          transition: "all 0.15s ease",
                        }}
                      >
                        {status}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* DOCUMENT LIST TABLE */}
            <div className="kmrl-card">
              <div className="card-header-custom">
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <span>Operational Documents</span>
                  <span
                    style={{
                      background: "#f1f5f9",
                      color: "#475569",
                      padding: "2px 8px",
                      borderRadius: 12,
                      fontSize: 11,
                      fontWeight: 700,
                    }}
                  >
                    {filteredDocs.length} records
                  </span>
                  {selectedDept !== "All" && (
                    <span style={{ color: "#2563eb", fontSize: 11.5 }}>
                      • Filtered for <strong>{selectedDept}</strong>
                    </span>
                  )}
                </div>

                <span style={{ fontSize: 11, color: "#64748b" }}>
                  Click <strong>"Review & Decide"</strong> to toggle AUTO/MANUAL mode or approve
                </span>
              </div>

              {filteredDocs.length === 0 ? (
                <div style={{ padding: 48, textAlign: "center", color: "#64748b" }}>
                  <div style={{ fontSize: 36, marginBottom: 10 }}>📄</div>
                  <h5 style={{ fontWeight: 700, color: "#0f172a" }}>No documents found</h5>
                  <p style={{ fontSize: 12 }}>
                    Try adjusting your department filter or clearing the search query.
                  </p>
                </div>
              ) : (
                <div style={{ overflowX: "auto" }}>
                  <table className="kmrl-table">
                    <thead>
                      <tr>
                        <th>Document & File</th>
                        <th>Department</th>
                        <th>AI Handling Mode</th>
                        <th>Status</th>
                        <th>Problem Statement / Summary</th>
                        <th>Uploader</th>
                        <th>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredDocs.map((doc) => {
                        const isAuto = doc.mode === "AUTO";
                        const isResolved = doc.status === "Resolved";
                        const deptCfg = DEPT_CONFIG[doc.assignedDepartment] || DEPT_CONFIG.All;

                        return (
                          <tr key={doc.id}>
                            <td style={{ maxWidth: 260 }}>
                              <div style={{ fontWeight: 700, color: "#0f172a", fontSize: 12.5 }}>
                                {doc.title}
                              </div>
                              <div
                                style={{
                                  fontSize: 10.5,
                                  color: "#64748b",
                                  marginTop: 3,
                                  display: "flex",
                                  alignItems: "center",
                                  gap: 6,
                                }}
                              >
                                <span style={{ color: "#2563eb" }}>📄 {doc.originalFileName}</span>
                                <span>•</span>
                                <span>{(doc.fileSizeKb / 1024).toFixed(1)} MB</span>
                              </div>
                            </td>

                            <td>
                              <span
                                style={{
                                  background: deptCfg.bg,
                                  color: deptCfg.color,
                                  border: `1px solid ${deptCfg.border}`,
                                  padding: "3px 9px",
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
                                  background: isAuto ? "#ede9fe" : "#ccfbf1",
                                  color: isAuto ? "#6d28d9" : "#0f766e",
                                  border: isAuto ? "1px solid #ddd6fe" : "1px solid #99f6e4",
                                  padding: "3px 9px",
                                  borderRadius: 14,
                                  fontSize: 10.5,
                                  fontWeight: 800,
                                  display: "inline-flex",
                                  alignItems: "center",
                                  gap: 4,
                                }}
                              >
                                {isAuto ? "⚡ AUTO MODE" : "✍ MANUAL MODE"}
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
                                <span>
                                  {isResolved ? "✓" : doc.status === "Processing" ? "⟳" : "●"}
                                </span>
                                <span>{doc.status}</span>
                              </span>
                            </td>

                            <td style={{ maxWidth: 280 }}>
                              <div
                                style={{
                                  fontSize: 11,
                                  color: "#475569",
                                  lineHeight: 1.45,
                                  display: "-webkit-box",
                                  WebkitLineClamp: 2,
                                  WebkitBoxOrient: "vertical",
                                  overflow: "hidden",
                                }}
                                title={
                                  isAuto
                                    ? doc.aiAnalysis.problemStatement
                                    : doc.aiAnalysis.summary
                                }
                              >
                                {isAuto
                                  ? doc.aiAnalysis.problemStatement
                                  : doc.aiAnalysis.summary}
                              </div>
                            </td>

                            <td>
                              <div style={{ fontSize: 11.5, fontWeight: 700, color: "#1e293b" }}>
                                {doc.uploader.name}
                              </div>
                              <div style={{ fontSize: 10, color: "#64748b" }}>
                                {new Date(doc.createdAt).toLocaleDateString("en-IN", {
                                  day: "numeric",
                                  month: "short",
                                })}
                              </div>
                            </td>

                            <td>
                              <button
                                onClick={() => setActiveModalDoc(doc)}
                                style={{
                                  padding: "6px 14px",
                                  borderRadius: 7,
                                  border: "none",
                                  background: isResolved
                                    ? "#f1f5f9"
                                    : isAuto
                                    ? "linear-gradient(135deg, #1d4ed8 0%, #1e40af 100%)"
                                    : "linear-gradient(135deg, #0d9488 0%, #0f766e 100%)",
                                  color: isResolved ? "#475569" : "#ffffff",
                                  fontSize: 11,
                                  fontWeight: 700,
                                  cursor: "pointer",
                                  display: "inline-flex",
                                  alignItems: "center",
                                  gap: 5,
                                  whiteSpace: "nowrap",
                                  boxShadow: isResolved
                                    ? "none"
                                    : "0 2px 6px rgba(0, 0, 0, 0.15)",
                                  transition: "all 0.15s ease",
                                }}
                              >
                                {isResolved ? "View Resolution" : "Review & Decide ⚡"}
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
        </section>
      </main>

      {/* Solution Inspector / Approval Modal */}
      <SolutionModal
        document={activeModalDoc}
        isOpen={!!activeModalDoc}
        onClose={() => setActiveModalDoc(null)}
        onUpdate={() => {
          setDocuments(documentStore.getDocuments());
          if (activeModalDoc) {
            setActiveModalDoc(documentStore.getDocumentById(activeModalDoc.id) || null);
          }
        }}
      />
    </div>
  );
}
