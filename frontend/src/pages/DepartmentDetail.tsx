import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import { KMRLDocument, KMRLDepartment, KMRLDocumentStatus } from "../types";
import { listKMRLDocuments } from "../services/document.service";
import { SolutionModal } from "../components/SolutionModal";

const DEPARTMENT_METADATA: Record<
  string,
  {
    head: string;
    email: string;
    description: string;
    location: string;
    slaHours: number;
    icon: string;
  }
> = {
  Maintenance: {
    head: "Er. K. R. Namboodiri",
    email: "kr.namboodiri@kmrl.co.in",
    description:
      "Rolling stock bogie overhauls, HVAC climate systems, pantograph wear monitoring, and depot preventive service.",
    location: "Muttom Depot Bay 1-4",
    slaHours: 12,
    icon: "🔧",
  },
  Engineering: {
    head: "Er. Sunita Varma",
    email: "sunita.varma@kmrl.co.in",
    description:
      "33kV traction substations, catenary lines, viaduct civil structures, and SCADA telemetry.",
    location: "Kaloor Engineering Complex",
    slaHours: 24,
    icon: "⚡",
  },
  Operations: {
    head: "Capt. A. K. Nair",
    email: "ak.nair@kmrl.co.in",
    description:
      "Station dwell times, mainline traffic scheduling, track point turnout machines, and passenger crowd logistics.",
    location: "JLN Operations Control Centre (OCC)",
    slaHours: 8,
    icon: "🚆",
  },
  HR: {
    head: "Meenakshi Sundaram",
    email: "m.sundaram@kmrl.co.in",
    description:
      "Industrial relations, depot shift rotation policies, night hazard allowances, and personnel welfare.",
    location: "KMRL Corporate House, Edapally",
    slaHours: 48,
    icon: "👥",
  },
  Safety: {
    head: "Dr. Paul Mathew",
    email: "paul.mathew@kmrl.co.in",
    description:
      "NFPA 2001 clean agent fire suppression, emergency egress tunnels, passenger evacuation drills, and QA audits.",
    location: "Aluva Safety Wing",
    slaHours: 6,
    icon: "🛡️",
  },
  "Signalling & Telecom": {
    head: "Er. P. Ramachandran",
    email: "p.ramachandran@kmrl.co.in",
    description:
      "ATO/ATP CBTC signalling, Platform Screen Door (PSD) optical sensors, and station optical fiber networks.",
    location: "Muttom Signalling & Telecom Lab",
    slaHours: 12,
    icon: "📡",
  },
};

export default function DepartmentDetail() {
  const { deptName } = useParams<{ deptName: string }>();
  const navigate = useNavigate();

  const currentDept = (decodeURIComponent(deptName || "Maintenance") as KMRLDepartment);
  const meta = DEPARTMENT_METADATA[currentDept] || {
    head: "Department Officer",
    email: "dept@kmrl.co.in",
    description: "KMRL departmental operational unit.",
    location: "Kochi Metro Operations",
    slaHours: 24,
    icon: "🏢",
  };

  const [documents, setDocuments] = useState<KMRLDocument[]>([]);
  const [selectedStatus, setSelectedStatus] = useState<KMRLDocumentStatus | "All">("All");
  const [search, setSearch] = useState("");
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

  // Filter department documents
  const deptDocs = documents.filter((d) => d.assignedDepartment === currentDept);
  const filteredDocs = deptDocs.filter((d) => {
    const matchesStatus = selectedStatus === "All" || d.status === selectedStatus;
    const matchesSearch =
      d.title.toLowerCase().includes(search.toLowerCase()) ||
      d.originalFileName.toLowerCase().includes(search.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  const total = deptDocs.length;
  const pending = deptDocs.filter((d) => d.status === "Pending").length;
  const processing = deptDocs.filter((d) => d.status === "Processing").length;
  const resolved = deptDocs.filter((d) => d.status === "Resolved").length;
  const clearanceRate = total > 0 ? Math.round((resolved / total) * 100) : 0;

  return (
    <div className="app-shell">
      <Navbar currentPage="Department Detail" />

      <main className="main-wrapper">
        <section className="page-content">
          <div className="page-container">
            {/* Back button & department title */}
            <div style={{ marginBottom: 16 }}>
              <button
                onClick={() => navigate("/dashboard")}
                style={{
                  background: "none",
                  border: "none",
                  color: "#2563eb",
                  fontSize: 12,
                  fontWeight: 600,
                  cursor: "pointer",
                  padding: 0,
                  display: "flex",
                  alignItems: "center",
                  gap: 4,
                  marginBottom: 12,
                }}
              >
                ← Back to Dashboard
              </button>

              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  flexWrap: "wrap",
                  gap: 16,
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                  <div
                    style={{
                      width: 52,
                      height: 52,
                      borderRadius: 12,
                      background: "linear-gradient(135deg, #173f78 0%, #1e4b8f 100%)",
                      color: "white",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: 26,
                    }}
                  >
                    {meta.icon}
                  </div>
                  <div>
                    <h1 className="page-title" style={{ margin: 0 }}>
                      {currentDept} Department
                    </h1>
                    <div className="page-subtitle" style={{ marginTop: 2 }}>
                      {meta.description}
                    </div>
                  </div>
                </div>

                <div style={{ display: "flex", gap: 10 }}>
                  <button
                    className="btn-kmrl"
                    onClick={() => navigate("/upload")}
                    style={{ fontSize: 12, padding: "8px 16px" }}
                  >
                    ↥ Upload Document for {currentDept}
                  </button>
                </div>
              </div>
            </div>

            {/* Department Meta & Analytics Cards */}
            <div className="row g-3 mb-4">
              <div className="col-md-4">
                <div className="kmrl-card" style={{ padding: "16px 20px" }}>
                  <div style={{ fontSize: 10.5, color: "#64748b", textTransform: "uppercase" }}>
                    Department Leadership
                  </div>
                  <strong style={{ fontSize: 14, color: "#0f172a", display: "block", marginTop: 2 }}>
                    {meta.head}
                  </strong>
                  <div style={{ fontSize: 11, color: "#2563eb" }}>{meta.email}</div>
                  <div style={{ fontSize: 11, color: "#64748b", marginTop: 6 }}>
                    📍 {meta.location}
                  </div>
                </div>
              </div>

              <div className="col-md-8">
                <div
                  className="kmrl-card"
                  style={{
                    padding: "16px 20px",
                    display: "grid",
                    gridTemplateColumns: "repeat(4, 1fr)",
                    gap: 12,
                  }}
                >
                  <div>
                    <div style={{ fontSize: 10.5, color: "#64748b" }}>TOTAL ASSIGNED</div>
                    <div style={{ fontSize: 22, fontWeight: 800, color: "#0f172a" }}>
                      {total}
                    </div>
                    <div style={{ fontSize: 10, color: "#64748b" }}>All active tickets</div>
                  </div>

                  <div>
                    <div style={{ fontSize: 10.5, color: "#dc2626" }}>PENDING ACTION</div>
                    <div style={{ fontSize: 22, fontWeight: 800, color: "#dc2626" }}>
                      {pending}
                    </div>
                    <div style={{ fontSize: 10, color: "#dc2626" }}>Needs resolution</div>
                  </div>

                  <div>
                    <div style={{ fontSize: 10.5, color: "#d97706" }}>INVESTIGATING</div>
                    <div style={{ fontSize: 22, fontWeight: 800, color: "#d97706" }}>
                      {processing}
                    </div>
                    <div style={{ fontSize: 10, color: "#d97706" }}>Under progress</div>
                  </div>

                  <div>
                    <div style={{ fontSize: 10.5, color: "#16a34a" }}>RESOLVED (SLA)</div>
                    <div style={{ fontSize: 22, fontWeight: 800, color: "#16a34a" }}>
                      {clearanceRate}%
                    </div>
                    <div style={{ fontSize: 10, color: "#16a34a" }}>
                      {resolved} cleared
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Department Files Table */}
            <div className="kmrl-card">
              <div
                className="card-header-custom"
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  flexWrap: "wrap",
                  gap: 12,
                }}
              >
                <div>
                  <span>All Documents Assigned to {currentDept} ({filteredDocs.length})</span>
                </div>

                {/* Filter and search */}
                <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                  <input
                    type="text"
                    placeholder="Search in this department..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    style={{
                      height: 32,
                      padding: "0 10px",
                      borderRadius: 6,
                      border: "1px solid #cbd5e1",
                      fontSize: 11,
                      width: 180,
                    }}
                  />

                  {(["All", "Pending", "Processing", "Resolved"] as const).map((status) => (
                    <button
                      key={status}
                      onClick={() => setSelectedStatus(status)}
                      style={{
                        padding: "4px 10px",
                        borderRadius: 6,
                        border: "1px solid",
                        borderColor: selectedStatus === status ? "#2563eb" : "#cbd5e1",
                        background: selectedStatus === status ? "#eff6ff" : "white",
                        color: selectedStatus === status ? "#1d4ed8" : "#475569",
                        fontSize: 10.5,
                        fontWeight: 600,
                        cursor: "pointer",
                      }}
                    >
                      {status}
                    </button>
                  ))}
                </div>
              </div>

              {filteredDocs.length === 0 ? (
                <div style={{ padding: 40, textAlign: "center", color: "#64748b" }}>
                  <h6>No documents found for {currentDept} with current filter.</h6>
                </div>
              ) : (
                <div style={{ overflowX: "auto" }}>
                  <table className="kmrl-table" style={{ width: "100%" }}>
                    <thead>
                      <tr>
                        <th>Document</th>
                        <th>AI Mode</th>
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
                        return (
                          <tr key={doc.id}>
                            <td>
                              <div style={{ fontWeight: 700, color: "#0f172a", fontSize: 12 }}>
                                {doc.title}
                              </div>
                              <div style={{ fontSize: 10, color: "#64748b", marginTop: 2 }}>
                                📄 {doc.originalFileName} • {(doc.fileSizeKb / 1024).toFixed(1)} MB
                              </div>
                            </td>

                            <td>
                              <span
                                style={{
                                  background: isAuto ? "#dbeafe" : "#ccfbf1",
                                  color: isAuto ? "#1e40af" : "#0f766e",
                                  padding: "2px 8px",
                                  borderRadius: 12,
                                  fontSize: 10,
                                  fontWeight: 700,
                                }}
                              >
                                {isAuto ? "⚡ AUTO" : "✍ MANUAL"}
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
                                {doc.status}
                              </span>
                            </td>

                            <td style={{ maxWidth: 300 }}>
                              <div
                                style={{
                                  fontSize: 11,
                                  color: "#334155",
                                  lineHeight: 1.4,
                                  display: "-webkit-box",
                                  WebkitLineClamp: 2,
                                  WebkitBoxOrient: "vertical",
                                  overflow: "hidden",
                                }}
                              >
                                {isAuto
                                  ? doc.aiAnalysis.problemStatement
                                  : doc.aiAnalysis.summary}
                              </div>
                            </td>

                            <td>
                              <div style={{ fontSize: 11, fontWeight: 600 }}>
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
                                  padding: "5px 12px",
                                  borderRadius: 6,
                                  border: "none",
                                  background: isResolved ? "#f1f5f9" : "#2563eb",
                                  color: isResolved ? "#475569" : "white",
                                  fontSize: 11,
                                  fontWeight: 700,
                                  cursor: "pointer",
                                }}
                              >
                                {isResolved ? "View Details" : "Decide Solution →"}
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

      {/* Solution Modal */}
      <SolutionModal
        document={activeModalDoc}
        isOpen={!!activeModalDoc}
        onClose={() => setActiveModalDoc(null)}
        onUpdate={() => void loadDocuments()}
      />
    </div>
  );
}
