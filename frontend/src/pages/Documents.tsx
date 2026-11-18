import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import PageLayout from "../components/PageLayout";
import { KMRLDocument, KMRLDepartment, KMRLDocumentStatus } from "../types";
import { documentStore } from "../services/documentStore";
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

export default function Documents() {
  const navigate = useNavigate();
  const [documents, setDocuments] = useState<KMRLDocument[]>([]);
  const [search, setSearch] = useState("");
  const [department, setDepartment] = useState<KMRLDepartment | "All">("All");
  const [status, setStatus] = useState<KMRLDocumentStatus | "All">("All");
  const [activeModalDoc, setActiveModalDoc] = useState<KMRLDocument | null>(null);

  useEffect(() => {
    setDocuments(documentStore.getDocuments());
    const unsubscribe = documentStore.subscribe((updated) => {
      setDocuments(updated);
    });
    return () => unsubscribe();
  }, []);

  const filtered = documents.filter((doc) => {
    const matchesSearch =
      doc.title.toLowerCase().includes(search.toLowerCase()) ||
      doc.originalFileName.toLowerCase().includes(search.toLowerCase()) ||
      doc.uploader.name.toLowerCase().includes(search.toLowerCase());

    const matchesDept =
      department === "All" || doc.assignedDepartment === department;

    const matchesStatus = status === "All" || doc.status === status;

    return matchesSearch && matchesDept && matchesStatus;
  });

  return (
    <PageLayout>
      <div className="page-heading-row">
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 800, margin: 0 }}>
            Central Document Registry
          </h1>
          <p style={{ margin: "4px 0 0", color: "#64748b", fontSize: 12 }}>
            {filtered.length} total operational records indexed across KMRL network
          </p>
        </div>

        <button
          className="primary-button"
          onClick={() => navigate("/upload")}
          style={{ display: "flex", alignItems: "center", gap: 6 }}
        >
          <span>↥</span> Upload & AI Scan Document
        </button>
      </div>

      <div className="document-toolbar">
        <div className="search-input">
          <span>⌕</span>
          <input
            placeholder="Search documents by title, file, or uploader..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <select
          value={department}
          onChange={(e) => setDepartment(e.target.value as any)}
        >
          {DEPARTMENTS.map((dept) => (
            <option key={dept} value={dept}>
              {dept === "All" ? "All Departments" : dept}
            </option>
          ))}
        </select>

        <select
          value={status}
          onChange={(e) => setStatus(e.target.value as any)}
        >
          <option value="All">All Status</option>
          <option value="Pending">Pending</option>
          <option value="Processing">Processing</option>
          <option value="Resolved">Resolved</option>
        </select>
      </div>

      <div className="documents-table panel" style={{ overflowX: "auto" }}>
        <table>
          <thead>
            <tr>
              <th>Document & Title</th>
              <th>Department</th>
              <th>AI Mode</th>
              <th>Status</th>
              <th>Uploaded By</th>
              <th>Date</th>
              <th>Action</th>
            </tr>
          </thead>

          <tbody>
            {filtered.map((doc) => {
              const isResolved = doc.status === "Resolved";
              return (
                <tr key={doc.id}>
                  <td>
                    <button
                      className="document-link"
                      onClick={() => setActiveModalDoc(doc)}
                      style={{
                        textAlign: "left",
                        background: "none",
                        border: "none",
                        cursor: "pointer",
                        padding: 0,
                      }}
                    >
                      <span className="file-icon">□</span>
                      <strong>{doc.title}</strong>
                    </button>
                    <div style={{ fontSize: 10, color: "#64748b", marginLeft: 22 }}>
                      {doc.originalFileName} • {(doc.fileSizeKb / 1024).toFixed(1)} MB
                    </div>
                  </td>

                  <td>
                    <span className="tag" style={{ background: "#f1f5f9", color: "#334155" }}>
                      {doc.assignedDepartment}
                    </span>
                  </td>

                  <td>
                    <span
                      style={{
                        background: doc.mode === "AUTO" ? "#dbeafe" : "#ccfbf1",
                        color: doc.mode === "AUTO" ? "#1e40af" : "#0f766e",
                        padding: "2px 8px",
                        borderRadius: 12,
                        fontSize: 10,
                        fontWeight: 700,
                      }}
                    >
                      {doc.mode === "AUTO" ? "⚡ AUTO" : "✍ MANUAL"}
                    </span>
                  </td>

                  <td>
                    <span
                      className={`status ${
                        isResolved
                          ? "success"
                          : doc.status === "Processing"
                          ? "processing"
                          : "failed"
                      }`}
                    >
                      • {doc.status}
                    </span>
                  </td>

                  <td>{doc.uploader.name}</td>
                  <td>
                    {new Date(doc.createdAt).toLocaleDateString("en-IN", {
                      day: "numeric",
                      month: "short",
                    })}
                  </td>

                  <td>
                    <button
                      onClick={() => setActiveModalDoc(doc)}
                      style={{
                        padding: "4px 10px",
                        borderRadius: 6,
                        border: "1px solid",
                        borderColor: isResolved ? "#86efac" : "#2563eb",
                        background: isResolved ? "#f0fdf4" : "#eff6ff",
                        color: isResolved ? "#166534" : "#1d4ed8",
                        fontSize: 10.5,
                        fontWeight: 700,
                        cursor: "pointer",
                      }}
                    >
                      {isResolved ? "View Solution" : "Inspect AI"}
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="pagination">
        <span>Showing 1–{filtered.length} of {documents.length}</span>
      </div>

      <SolutionModal
        document={activeModalDoc}
        isOpen={!!activeModalDoc}
        onClose={() => setActiveModalDoc(null)}
        onUpdate={() => setDocuments(documentStore.getDocuments())}
      />
    </PageLayout>
  );
}