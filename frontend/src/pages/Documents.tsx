import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import PageLayout from "../components/PageLayout";
import { KMRLDocument, KMRLDepartment, KMRLDocumentStatus, ProcessingMode } from "../types";
import { listKMRLDocuments } from "../services/document.service";
import { SolutionModal } from "../components/SolutionModal";

const DEPARTMENTS: (KMRLDepartment | "All")[] = [
  "All",
  "Maintenance",
  "Engineering",
  "Operations",
  "HR",
  "Safety",
  "Signalling & Telecom",
];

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

export default function Documents() {
  const navigate = useNavigate();
  const [documents, setDocuments] = useState<KMRLDocument[]>([]);
  const [search, setSearch] = useState("");
  const [department, setDepartment] = useState<KMRLDepartment | "All">("All");
  const [status, setStatus] = useState<KMRLDocumentStatus | "All">("All");
  const [mode, setMode] = useState<ProcessingMode | "All">("All");
  const [activeModalDoc, setActiveModalDoc] = useState<KMRLDocument | null>(null);

  const loadDocuments = async () => {
    try {
      setDocuments(await listKMRLDocuments());
    } catch (error) {
      console.error("Unable to load documents from the KMRL API", error);
      setDocuments([]);
    }
  };

  useEffect(() => {
    void loadDocuments();
  }, []);

  const pendingCount = documents.filter((d) => d.status === "Pending").length;
  const processingCount = documents.filter((d) => d.status === "Processing").length;
  const resolvedCount = documents.filter((d) => d.status === "Resolved").length;
  const autoCount = documents.filter((d) => d.mode === "AUTO").length;

  const filtered = documents.filter((doc) => {
    const q = search.toLowerCase().trim();
    const matchesSearch =
      !q ||
      doc.title.toLowerCase().includes(q) ||
      doc.originalFileName.toLowerCase().includes(q) ||
      doc.uploader.name.toLowerCase().includes(q) ||
      doc.aiAnalysis?.problemStatement?.toLowerCase().includes(q) ||
      doc.assignedDepartment.toLowerCase().includes(q);

    const matchesDept =
      department === "All" || doc.assignedDepartment === department;

    const matchesStatus = status === "All" || doc.status === status;
    const matchesMode = mode === "All" || doc.mode === mode;

    return matchesSearch && matchesDept && matchesStatus && matchesMode;
  });

  const hasActiveFilters = search !== "" || department !== "All" || status !== "All" || mode !== "All";

  const resetFilters = () => {
    setSearch("");
    setDepartment("All");
    setStatus("All");
    setMode("All");
  };

  return (
    <PageLayout currentPage="Documents">
      {/* PAGE HEADER */}
      <div className="page-heading-row" style={{ marginBottom: 24 }}>
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 6 }}>
            <span
              style={{
                fontSize: 10.5,
                fontWeight: 800,
                color: "#1d4ed8",
                background: "#eff6ff",
                border: "1px solid #bfdbfe",
                padding: "2px 8px",
                borderRadius: 12,
                letterSpacing: 0.5,
              }}
            >
              KMRL CENTRAL REGISTRY
            </span>
            <span style={{ fontSize: 11, color: "#64748b" }}>• Operational Ingestion Hub</span>
          </div>

          <h1 className="page-title" style={{ fontSize: 26, margin: 0 }}>
            Central Document Registry
          </h1>
          <p className="page-subtitle" style={{ fontSize: 13.5, margin: "6px 0 0" }}>
            {filtered.length} total operational records indexed across KMRL network
          </p>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
          <button
            className="btn-kmrl"
            onClick={() => navigate("/upload")}
            style={{
              padding: "11px 20px",
              fontSize: 13,
              borderRadius: 10,
              boxShadow: "0 4px 14px rgba(29, 78, 216, 0.35)",
            }}
          >
            <span>↥</span> Upload & AI Scan Document
          </button>
        </div>
      </div>

      {/* KPI METRIC CARDS */}
      <div className="row g-3 mb-4">
        <div className="col-lg-3 col-sm-6">
          <div className="kmrl-card stat-card" style={{ borderTop: "3.5px solid #2563eb" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
              <div>
                <div className="stat-label">TOTAL RECORDS</div>
                <div className="stat-number" style={{ color: "#1e3a8a" }}>
                  {documents.length}
                </div>
              </div>
              <div className="stat-icon" style={{ background: "#eff6ff", color: "#2563eb" }}>
                📄
              </div>
            </div>
            <div className="stat-note" style={{ color: "#0284c7" }}>
              <span>⚡</span> {autoCount} in AUTO Mode ({Math.round((autoCount / (documents.length || 1)) * 100)}%)
            </div>
          </div>
        </div>

        <div className="col-lg-3 col-sm-6">
          <div className="kmrl-card stat-card" style={{ borderTop: "3.5px solid #ef4444" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
              <div>
                <div className="stat-label">PENDING REVIEW</div>
                <div className="stat-number" style={{ color: "#991b1b" }}>
                  {pendingCount}
                </div>
              </div>
              <div className="stat-icon" style={{ background: "#fef2f2", color: "#dc2626" }}>
                ⚠️
              </div>
            </div>
            <div className="stat-note" style={{ color: "#dc2626" }}>
              <span>•</span> Awaiting Admin Action
            </div>
          </div>
        </div>

        <div className="col-lg-3 col-sm-6">
          <div className="kmrl-card stat-card" style={{ borderTop: "3.5px solid #f59e0b" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
              <div>
                <div className="stat-label">IN PROCESSING</div>
                <div className="stat-number" style={{ color: "#92400e" }}>
                  {processingCount}
                </div>
              </div>
              <div className="stat-icon" style={{ background: "#fffbeb", color: "#d97706" }}>
                ⚙️
              </div>
            </div>
            <div className="stat-note" style={{ color: "#d97706" }}>
              <span>•</span> Active Telemetry Scans
            </div>
          </div>
        </div>

        <div className="col-lg-3 col-sm-6">
          <div className="kmrl-card stat-card" style={{ borderTop: "3.5px solid #10b981" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
              <div>
                <div className="stat-label">RESOLVED & CLEARED</div>
                <div className="stat-number" style={{ color: "#065f46" }}>
                  {resolvedCount}
                </div>
              </div>
              <div className="stat-icon" style={{ background: "#ecfdf5", color: "#059669" }}>
                ✓
              </div>
            </div>
            <div className="stat-note" style={{ color: "#059669" }}>
              <span>•</span> Solutions Approved
            </div>
          </div>
        </div>
      </div>

      {/* FILTER & SEARCH TOOLBAR CARD */}
      <div className="kmrl-card mb-4" style={{ padding: "16px 20px" }}>
        <div style={{ display: "flex", gap: 12, flexWrap: "wrap", alignItems: "center" }}>
          {/* Search box */}
          <div style={{ flex: 1, minWidth: 280, position: "relative" }}>
            <span
              style={{
                position: "absolute",
                left: 14,
                top: "50%",
                transform: "translateY(-50%)",
                color: "#94a3b8",
                fontSize: 16,
              }}
            >
              ⌕
            </span>
            <input
              type="text"
              placeholder="Search documents by title, file, uploader, problem keywords..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{
                width: "100%",
                height: 42,
                padding: "0 34px 0 38px",
                borderRadius: 8,
                border: "1px solid #cbd5e1",
                fontSize: 13,
                outline: "none",
                background: "#ffffff",
              }}
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                style={{
                  position: "absolute",
                  right: 12,
                  top: "50%",
                  transform: "translateY(-50%)",
                  background: "transparent",
                  border: "none",
                  cursor: "pointer",
                  color: "#94a3b8",
                  fontSize: 14,
                  padding: 0,
                }}
                title="Clear search"
              >
                ✕
              </button>
            )}
          </div>

          {/* Department Filter */}
          <select
            value={department}
            onChange={(e) => setDepartment(e.target.value as any)}
            style={{
              height: 42,
              padding: "0 14px",
              borderRadius: 8,
              border: "1px solid #cbd5e1",
              fontSize: 13,
              fontWeight: 600,
              color: "#334155",
              background: "#ffffff",
              cursor: "pointer",
              outline: "none",
            }}
          >
            {DEPARTMENTS.map((dept) => (
              <option key={dept} value={dept}>
                {dept === "All" ? "All Departments" : dept}
              </option>
            ))}
          </select>

          {/* Status Filter */}
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value as any)}
            style={{
              height: 42,
              padding: "0 14px",
              borderRadius: 8,
              border: "1px solid #cbd5e1",
              fontSize: 13,
              fontWeight: 600,
              color: "#334155",
              background: "#ffffff",
              cursor: "pointer",
              outline: "none",
            }}
          >
            <option value="All">All Status</option>
            <option value="Pending">Pending Review</option>
            <option value="Processing">In Processing</option>
            <option value="Resolved">Resolved</option>
          </select>

          {/* AI Mode Filter */}
          <select
            value={mode}
            onChange={(e) => setMode(e.target.value as any)}
            style={{
              height: 42,
              padding: "0 14px",
              borderRadius: 8,
              border: "1px solid #cbd5e1",
              fontSize: 13,
              fontWeight: 600,
              color: "#334155",
              background: "#ffffff",
              cursor: "pointer",
              outline: "none",
            }}
          >
            <option value="All">All AI Modes</option>
            <option value="AUTO">⚡ AUTO Mode</option>
            <option value="MANUAL">✍ MANUAL Mode</option>
          </select>

          {/* Reset Filters button */}
          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetFilters}
              style={{
                height: 42,
                padding: "0 14px",
                borderRadius: 8,
                border: "1px solid #fecaca",
                background: "#fef2f2",
                color: "#b91c1c",
                fontSize: 12,
                fontWeight: 700,
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                gap: 6,
              }}
            >
              <span>✕</span> Reset
            </button>
          )}
        </div>
      </div>

      {/* CENTRAL DOCUMENT REGISTRY TABLE CARD */}
      <div className="kmrl-card mb-4" style={{ overflow: "hidden" }}>
        <div className="card-header-custom" style={{ padding: "16px 22px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <span style={{ fontSize: 14, fontWeight: 800, color: "#0f172a" }}>
              Central Operational Registry
            </span>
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
              {filtered.length} of {documents.length} records
            </span>
            {department !== "All" && (
              <span style={{ color: "#2563eb", fontSize: 12 }}>
                • Unit: <strong>{department}</strong>
              </span>
            )}
          </div>

          <span style={{ fontSize: 11.5, color: "#64748b" }}>
            Click any title or <strong>"Inspect AI"</strong> to review diagnostics & toggle resolution mode
          </span>
        </div>

        {filtered.length === 0 ? (
          <div style={{ padding: "50px 20px", textAlign: "center", color: "#64748b" }}>
            <div style={{ fontSize: 40, marginBottom: 12 }}>📄</div>
            <h5 style={{ fontWeight: 800, color: "#0f172a", marginBottom: 6 }}>
              No operational documents found
            </h5>
            <p style={{ fontSize: 13, maxWidth: 460, margin: "0 auto 16px", color: "#64748b" }}>
              No documents matched the current search query or filter selection. Try clearing filters or uploading a new document.
            </p>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="btn-kmrl"
                style={{ padding: "8px 16px", fontSize: 12 }}
              >
                Clear All Filters
              </button>
            )}
          </div>
        ) : (
          <div style={{ overflowX: "auto" }}>
            <table className="kmrl-table">
              <thead>
                <tr>
                  <th style={{ width: "32%" }}>Document & Title</th>
                  <th style={{ width: "16%" }}>Department</th>
                  <th style={{ width: "11%" }}>AI Mode</th>
                  <th style={{ width: "11%" }}>Status</th>
                  <th style={{ width: "13%" }}>Uploaded By</th>
                  <th style={{ width: "9%" }}>Date</th>
                  <th style={{ width: "8%", textAlign: "center" }}>Action</th>
                </tr>
              </thead>

              <tbody>
                {filtered.map((doc) => {
                  const isResolved = doc.status === "Resolved";
                  const isAuto = doc.mode === "AUTO";
                  const deptCfg = DEPT_CONFIG[doc.assignedDepartment] || DEPT_CONFIG.All;
                  const uploaderInitials = doc.uploader.name
                    ? doc.uploader.name
                        .split(" ")
                        .map((n) => n[0])
                        .slice(0, 2)
                        .join("")
                    : "KM";

                  return (
                    <tr key={doc.id}>
                      {/* Document & Title */}
                      <td>
                        <div style={{ display: "flex", alignItems: "flex-start", gap: 12 }}>
                          <div
                            style={{
                              width: 34,
                              height: 34,
                              borderRadius: 8,
                              background: "linear-gradient(135deg, #eff6ff 0%, #dbeafe 100%)",
                              color: "#2563eb",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              fontSize: 16,
                              flexShrink: 0,
                              marginTop: 2,
                            }}
                          >
                            📄
                          </div>

                          <div>
                            <button
                              type="button"
                              onClick={() => setActiveModalDoc(doc)}
                              style={{
                                textAlign: "left",
                                background: "none",
                                border: "none",
                                cursor: "pointer",
                                padding: 0,
                                fontWeight: 700,
                                fontSize: 13.5,
                                color: "#0f172a",
                                lineHeight: 1.35,
                                display: "block",
                                transition: "color 0.15s ease",
                              }}
                              onMouseEnter={(e) => {
                                e.currentTarget.style.color = "#1d4ed8";
                              }}
                              onMouseLeave={(e) => {
                                e.currentTarget.style.color = "#0f172a";
                              }}
                            >
                              {doc.title}
                            </button>

                            <div
                              style={{
                                fontSize: 11,
                                color: "#64748b",
                                marginTop: 4,
                                display: "flex",
                                alignItems: "center",
                                gap: 6,
                                flexWrap: "wrap",
                              }}
                            >
                              <span style={{ color: "#3b82f6", fontWeight: 500 }}>
                                {doc.originalFileName}
                              </span>
                              <span>•</span>
                              <span>{(doc.fileSizeKb / 1024).toFixed(1)} MB</span>
                              {doc.aiAnalysis?.confidenceScore && (
                                <>
                                  <span>•</span>
                                  <span style={{ color: "#059669", fontWeight: 600 }}>
                                    {Math.round(doc.aiAnalysis.confidenceScore * 100)}% AI Match
                                  </span>
                                </>
                              )}
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* Department */}
                      <td>
                        <span
                          style={{
                            background: deptCfg.bg,
                            color: deptCfg.color,
                            border: `1px solid ${deptCfg.border}`,
                            padding: "4px 10px",
                            borderRadius: 6,
                            fontSize: 11.5,
                            fontWeight: 700,
                            display: "inline-flex",
                            alignItems: "center",
                            gap: 5,
                            whiteSpace: "nowrap",
                          }}
                        >
                          <span>{deptCfg.icon}</span>
                          <span>{doc.assignedDepartment}</span>
                        </span>
                      </td>

                      {/* AI Mode */}
                      <td>
                        <span
                          style={{
                            background: isAuto ? "#ede9fe" : "#ccfbf1",
                            color: isAuto ? "#6d28d9" : "#0f766e",
                            border: isAuto ? "1px solid #ddd6fe" : "1px solid #99f6e4",
                            padding: "3px 9px",
                            borderRadius: 14,
                            fontSize: 11,
                            fontWeight: 800,
                            display: "inline-flex",
                            alignItems: "center",
                            gap: 4,
                            whiteSpace: "nowrap",
                          }}
                        >
                          {isAuto ? "⚡ AUTO" : "✍ MANUAL"}
                        </span>
                      </td>

                      {/* Status */}
                      <td>
                        <span
                          style={{
                            display: "inline-flex",
                            alignItems: "center",
                            gap: 6,
                            padding: "4px 10px",
                            borderRadius: 20,
                            fontSize: 11.5,
                            fontWeight: 700,
                            whiteSpace: "nowrap",
                            background: isResolved
                              ? "#ecfdf5"
                              : doc.status === "Processing"
                              ? "#fffbeb"
                              : "#fef2f2",
                            color: isResolved
                              ? "#065f46"
                              : doc.status === "Processing"
                              ? "#92400e"
                              : "#991b1b",
                            border: `1px solid ${
                              isResolved
                                ? "#a7f3d0"
                                : doc.status === "Processing"
                                ? "#fde68a"
                                : "#fecaca"
                            }`,
                          }}
                        >
                          <span
                            style={{
                              width: 6,
                              height: 6,
                              borderRadius: "50%",
                              background: isResolved
                                ? "#10b981"
                                : doc.status === "Processing"
                                ? "#f59e0b"
                                : "#ef4444",
                            }}
                          />
                          <span>{doc.status}</span>
                        </span>
                      </td>

                      {/* Uploaded By */}
                      <td>
                        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                          <div
                            style={{
                              width: 28,
                              height: 28,
                              borderRadius: "50%",
                              background: "#f1f5f9",
                              color: "#334155",
                              border: "1px solid #cbd5e1",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              fontSize: 11,
                              fontWeight: 700,
                              flexShrink: 0,
                            }}
                          >
                            {uploaderInitials}
                          </div>
                          <div>
                            <div style={{ fontSize: 12.5, fontWeight: 700, color: "#0f172a" }}>
                              {doc.uploader.name}
                            </div>
                            <div style={{ fontSize: 10, color: "#64748b" }}>
                              {doc.uploader.role === "admin" ? "Admin" : "KMRL Staff"}
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* Date */}
                      <td>
                        <span style={{ fontSize: 12, color: "#475569", fontWeight: 600 }}>
                          {new Date(doc.createdAt).toLocaleDateString("en-IN", {
                            day: "numeric",
                            month: "short",
                            year: "numeric",
                          })}
                        </span>
                      </td>

                      {/* Action Button */}
                      <td style={{ textAlign: "center" }}>
                        <button
                          type="button"
                          onClick={() => setActiveModalDoc(doc)}
                          style={{
                            padding: "6px 14px",
                            borderRadius: 8,
                            border: "1px solid",
                            borderColor: isResolved ? "#86efac" : "#93c5fd",
                            background: isResolved ? "#f0fdf4" : "#eff6ff",
                            color: isResolved ? "#166534" : "#1d4ed8",
                            fontSize: 11.5,
                            fontWeight: 700,
                            cursor: "pointer",
                            whiteSpace: "nowrap",
                            boxShadow: "0 1px 2px rgba(0,0,0,0.04)",
                            transition: "all 0.15s ease",
                          }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.transform = "translateY(-1px)";
                            e.currentTarget.style.boxShadow = isResolved
                              ? "0 3px 8px rgba(16, 185, 129, 0.2)"
                              : "0 3px 8px rgba(37, 99, 235, 0.2)";
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.transform = "translateY(0)";
                            e.currentTarget.style.boxShadow = "0 1px 2px rgba(0,0,0,0.04)";
                          }}
                        >
                          {isResolved ? "View Solution ✓" : "Inspect AI →"}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* TABLE FOOTER */}
        <div
          style={{
            padding: "14px 22px",
            borderTop: "1px solid #f1f5f9",
            background: "#f8fafc",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            fontSize: 12.5,
            color: "#64748b",
            fontWeight: 600,
            flexWrap: "wrap",
            gap: 10,
          }}
        >
          <span>
            Showing 1–{filtered.length} of {documents.length} operational documents across KMRL network
          </span>

          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <span style={{ fontSize: 11, color: "#94a3b8" }}>
              Kochi Metro Rail Limited • Automated Document Intelligence
            </span>
          </div>
        </div>
      </div>

      {/* SOLUTION MODAL */}
      <SolutionModal
        document={activeModalDoc}
        isOpen={!!activeModalDoc}
        onClose={() => setActiveModalDoc(null)}
        onUpdate={() => void loadDocuments()}
      />
    </PageLayout>
  );
}
