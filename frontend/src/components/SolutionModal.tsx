import React, { useState, useEffect } from "react";
import { KMRLDocument, ProcessingMode } from "../types";
import {
  resolveKMRLDocument,
  updateKMRLDocument,
} from "../services/document.service";
import { useAuth } from "../context/AuthContext";

interface SolutionModalProps {
  document: KMRLDocument | null;
  isOpen: boolean;
  onClose: () => void;
  onUpdate?: () => void;
}

export const SolutionModal: React.FC<SolutionModalProps> = ({
  document,
  isOpen,
  onClose,
  onUpdate,
}) => {
  const { user } = useAuth();
  const [currentMode, setCurrentMode] = useState<ProcessingMode>("AUTO");
  const [solutionText, setSolutionText] = useState("");
  const [adminComment, setAdminComment] = useState("");
  const [isEditing, setIsEditing] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successToast, setSuccessToast] = useState("");
  const [actionError, setActionError] = useState("");

  useEffect(() => {
    if (!document) return;
    setCurrentMode(document.mode);
    setSolutionText(
      document.adminResolution?.approvedSolution ||
        document.aiAnalysis.suggestedSolution ||
        ""
    );
    setAdminComment(document.adminResolution?.comments || "");
    setIsEditing(false);
    setSuccessToast("");
    setActionError("");
  }, [document]);

  const handleToggleMode = async (newMode: ProcessingMode) => {
    if (!document || newMode === currentMode) return;
    setCurrentMode(newMode);
    setActionError("");
    if (newMode === "MANUAL" && !solutionText) {
      setSolutionText("");
    } else if (newMode === "AUTO" && !solutionText) {
      setSolutionText(document.aiAnalysis.suggestedSolution || "");
    }
    try {
      await updateKMRLDocument(document.id, { mode: newMode });
      onUpdate?.();
    } catch (error: any) {
      setCurrentMode(document.mode);
      setActionError(
        error.response?.data?.message || "Unable to update the processing mode."
      );
    }
  };

  const handleResolveAndSend = async () => {
    if (!document || !solutionText.trim()) {
      alert("Please provide a solution before approving/sending.");
      return;
    }

    setIsSubmitting(true);
    setActionError("");
    try {
      await resolveKMRLDocument(
        document.id,
        { approvedSolution: solutionText, comments: adminComment || undefined }
      );
      setSuccessToast("Solution successfully approved & sent to department!");
      setTimeout(() => {
        onUpdate?.();
        onClose();
      }, 1000);
    } catch (error: any) {
      setActionError(
        error.response?.data?.message || "Unable to approve and dispatch the solution."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen || !document) return null;

  const isResolved = document.status === "Resolved";
  const isAdmin = user?.role === "admin";

  return (
    <div
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: "rgba(15, 23, 42, 0.65)",
        backdropFilter: "blur(4px)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 1050,
        padding: 20,
      }}
      onClick={onClose}
    >
      <div
        style={{
          backgroundColor: "#ffffff",
          borderRadius: 14,
          maxWidth: 780,
          width: "100%",
          maxHeight: "92vh",
          display: "flex",
          flexDirection: "column",
          boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.25)",
          border: "1px solid #e2e8f0",
          overflow: "hidden",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div
          style={{
            padding: "18px 24px",
            borderBottom: "1px solid #edf2f7",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            background: "linear-gradient(135deg, #173f78 0%, #1e4b8f 100%)",
            color: "white",
          }}
        >
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 4 }}>
              <span
                style={{
                  background: "rgba(255,255,255,0.2)",
                  padding: "2px 8px",
                  borderRadius: 4,
                  fontSize: 10,
                  fontWeight: 700,
                  letterSpacing: 0.5,
                }}
              >
                {document.id}
              </span>
              <span
                style={{
                  background:
                    document.status === "Resolved"
                      ? "#10b981"
                      : document.status === "Processing"
                      ? "#f59e0b"
                      : "#6366f1",
                  color: "white",
                  padding: "2px 10px",
                  borderRadius: 12,
                  fontSize: 10,
                  fontWeight: 700,
                }}
              >
                ● {document.status.toUpperCase()}
              </span>
            </div>
            <h2 style={{ fontSize: 17, fontWeight: 700, margin: 0, color: "#ffffff" }}>
              {document.title}
            </h2>
          </div>

          <button
            onClick={onClose}
            style={{
              background: "rgba(255,255,255,0.15)",
              border: "none",
              color: "white",
              fontSize: 16,
              width: 32,
              height: 32,
              borderRadius: "50%",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            ✕
          </button>
        </div>

        {/* Content Body */}
        <div style={{ padding: "22px 26px", overflowY: "auto", flex: 1 }}>
          {successToast && (
            <div
              style={{
                background: "#ecfdf5",
                color: "#065f46",
                padding: "10px 14px",
                borderRadius: 8,
                fontSize: 12,
                fontWeight: 600,
                marginBottom: 16,
                border: "1px solid #a7f3d0",
                display: "flex",
                alignItems: "center",
                gap: 8,
              }}
            >
              <span>✓</span> {successToast}
            </div>
          )}

          {actionError && (
            <div
              role="alert"
              style={{
                background: "#fef2f2",
                color: "#991b1b",
                padding: "10px 14px",
                borderRadius: 8,
                fontSize: 12,
                fontWeight: 600,
                marginBottom: 16,
                border: "1px solid #fecaca",
              }}
            >
              {actionError}
            </div>
          )}

          {/* Meta bar */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))",
              gap: 12,
              background: "#f8fafc",
              padding: "12px 16px",
              borderRadius: 10,
              border: "1px solid #e2e8f0",
              marginBottom: 20,
            }}
          >
            <div>
              <div style={{ fontSize: 10, color: "#64748b", textTransform: "uppercase" }}>
                Routed Department
              </div>
              <strong style={{ fontSize: 13, color: "#1e293b" }}>
                {document.assignedDepartment}
              </strong>
            </div>

            <div>
              <div style={{ fontSize: 10, color: "#64748b", textTransform: "uppercase" }}>
                AI Confidence
              </div>
              <strong style={{ fontSize: 13, color: "#0d9488" }}>
                {Math.round((document.aiAnalysis.confidenceScore || 0.95) * 100)}% Match
              </strong>
            </div>

            <div>
              <div style={{ fontSize: 10, color: "#64748b", textTransform: "uppercase" }}>
                Uploader
              </div>
              <strong style={{ fontSize: 13, color: "#1e293b" }}>
                {document.uploader?.name || "KMRL Staff"}
              </strong>
            </div>

            <div>
              <div style={{ fontSize: 10, color: "#64748b", textTransform: "uppercase" }}>
                Original File
              </div>
              <span
                style={{
                  fontSize: 12,
                  color: "#2563eb",
                  textDecoration: "underline",
                  cursor: "pointer",
                }}
                title={document.originalFileName}
              >
                📄 {document.originalFileName}
              </span>
            </div>
          </div>

          {/* AI Mode Selector Toggle Card */}
          <div
            style={{
              background: "#f1f5f9",
              borderRadius: 10,
              padding: "12px 16px",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              marginBottom: 20,
              border: "1px solid #e2e8f0",
            }}
          >
            <div>
              <div style={{ fontSize: 11, fontWeight: 700, color: "#0f172a" }}>
                AI Processing Handling Mode:
              </div>
              <div style={{ fontSize: 11, color: "#64748b" }}>
                {currentMode === "AUTO"
                  ? "AUTO MODE: AI directly produces problem statement & suggested solution"
                  : "MANUAL MODE: AI generates full summary so Admin provides their own solution"}
              </div>
            </div>

            <div
              style={{
                display: "inline-flex",
                background: "#e2e8f0",
                padding: 3,
                borderRadius: 8,
              }}
            >
              <button
                type="button"
                onClick={() => handleToggleMode("AUTO")}
                disabled={!isAdmin}
                style={{
                  border: "none",
                  padding: "6px 14px",
                  borderRadius: 6,
                  fontSize: 11,
                  fontWeight: 700,
                  cursor: isAdmin ? "pointer" : "not-allowed",
                  opacity: isAdmin ? 1 : 0.65,
                  background: currentMode === "AUTO" ? "#2563eb" : "transparent",
                  color: currentMode === "AUTO" ? "#ffffff" : "#475569",
                  boxShadow:
                    currentMode === "AUTO"
                      ? "0 2px 4px rgba(37,99,235,0.25)"
                      : "none",
                  transition: "all 0.15s",
                }}
              >
                ⚡ AUTO MODE
              </button>

              <button
                type="button"
                onClick={() => handleToggleMode("MANUAL")}
                disabled={!isAdmin}
                style={{
                  border: "none",
                  padding: "6px 14px",
                  borderRadius: 6,
                  fontSize: 11,
                  fontWeight: 700,
                  cursor: isAdmin ? "pointer" : "not-allowed",
                  opacity: isAdmin ? 1 : 0.65,
                  background: currentMode === "MANUAL" ? "#0f766e" : "transparent",
                  color: currentMode === "MANUAL" ? "#ffffff" : "#475569",
                  boxShadow:
                    currentMode === "MANUAL"
                      ? "0 2px 4px rgba(15,118,110,0.25)"
                      : "none",
                  transition: "all 0.15s",
                }}
              >
                ✍ MANUAL MODE
              </button>
            </div>
          </div>

          {/* DUAL MODE DISPLAY */}
          {currentMode === "AUTO" ? (
            /* AUTO MODE: Problem Statement + Suggested Solution */
            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              {/* Problem Statement Card */}
              <div
                style={{
                  background: "#fff7ed",
                  border: "1px solid #fed7aa",
                  borderRadius: 10,
                  padding: "14px 18px",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 6,
                    color: "#9a3412",
                    fontSize: 12,
                    fontWeight: 700,
                    marginBottom: 6,
                  }}
                >
                  <span>⚠️</span> AI-DETECTED PROBLEM STATEMENT
                </div>
                <p
                  style={{
                    fontSize: 12.5,
                    lineHeight: 1.6,
                    color: "#431407",
                    margin: 0,
                  }}
                >
                  {document.aiAnalysis.problemStatement ||
                    "Scanned document indicates an equipment operational parameter threshold anomaly requiring department intervention."}
                </p>
              </div>

              {/* Suggested Solution Card */}
              <div
                style={{
                  background: "#f0fdf4",
                  border: "1px solid #bbf7d0",
                  borderRadius: 10,
                  padding: "14px 18px",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    marginBottom: 8,
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 6,
                      color: "#166534",
                      fontSize: 12,
                      fontWeight: 700,
                    }}
                  >
                    <span>💡</span> GROQ AI SUGGESTED TECHNICAL SOLUTION
                  </div>

                  {isAdmin && !isResolved && (
                    <button
                      type="button"
                      onClick={() => setIsEditing(!isEditing)}
                      style={{
                        background: "none",
                        border: "1px solid #86efac",
                        padding: "3px 10px",
                        borderRadius: 6,
                        fontSize: 10.5,
                        fontWeight: 600,
                        color: "#15803d",
                        cursor: "pointer",
                      }}
                    >
                      {isEditing ? "Cancel Edit" : "✎ Edit AI Solution"}
                    </button>
                  )}
                </div>

                {isEditing ? (
                  <textarea
                    rows={5}
                    value={solutionText}
                    onChange={(e) => setSolutionText(e.target.value)}
                    style={{
                      width: "100%",
                      fontSize: 12,
                      fontFamily: "monospace",
                      padding: 10,
                      borderRadius: 8,
                      border: "1px solid #86efac",
                      background: "#ffffff",
                    }}
                  />
                ) : (
                  <pre
                    style={{
                      fontSize: 12,
                      lineHeight: 1.6,
                      color: "#14532d",
                      margin: 0,
                      whiteSpace: "pre-wrap",
                      fontFamily: "inherit",
                    }}
                  >
                    {solutionText ||
                      document.aiAnalysis.suggestedSolution ||
                      "Awaiting solution formulation."}
                  </pre>
                )}
              </div>
            </div>
          ) : (
            /* MANUAL MODE: AI Summary + Admin Own Solution Input */
            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              {/* Executive Summary Card */}
              <div
                style={{
                  background: "#eff6ff",
                  border: "1px solid #bfdbfe",
                  borderRadius: 10,
                  padding: "14px 18px",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 6,
                    color: "#1e40af",
                    fontSize: 12,
                    fontWeight: 700,
                    marginBottom: 6,
                  }}
                >
                  <span>📋</span> AI-GENERATED COMPREHENSIVE SUMMARY (FOR ADMIN DECISION)
                </div>
                <p
                  style={{
                    fontSize: 12.5,
                    lineHeight: 1.6,
                    color: "#1e3a8a",
                    margin: 0,
                  }}
                >
                  {document.aiAnalysis.summary ||
                    "This document has been extracted by Groq OCR. Admin review is enabled for manual resolution definition."}
                </p>

                {document.aiAnalysis.keyPoints && (
                  <div style={{ marginTop: 10 }}>
                    <div
                      style={{
                        fontSize: 11,
                        fontWeight: 700,
                        color: "#1e3a8a",
                        marginBottom: 4,
                      }}
                    >
                      Key Extracted Points:
                    </div>
                    <ul
                      style={{
                        margin: 0,
                        paddingLeft: 18,
                        fontSize: 11.5,
                        color: "#1e40af",
                      }}
                    >
                      {document.aiAnalysis.keyPoints.map((pt, idx) => (
                        <li key={idx}>{pt}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              {/* Admin Solution Input Textarea */}
              <div
                style={{
                  background: "#ffffff",
                  border: "1px solid #cbd5e1",
                  borderRadius: 10,
                  padding: "14px 18px",
                }}
              >
                <label
                  style={{
                    display: "block",
                    fontSize: 12,
                    fontWeight: 700,
                    color: "#0f172a",
                    marginBottom: 6,
                  }}
                >
                  ✍ Admin's Prescribed Solution & Corrective Directive:
                </label>
                <textarea
                  rows={4}
                  placeholder="Type your official administrative solution and directive for this case..."
                  value={solutionText}
                  onChange={(e) => setSolutionText(e.target.value)}
                  disabled={isResolved || !isAdmin}
                  style={{
                    width: "100%",
                    fontSize: 12,
                    padding: 10,
                    borderRadius: 8,
                    border: "1px solid #cbd5e1",
                    background: isResolved ? "#f8fafc" : "#ffffff",
                    color: "#0f172a",
                  }}
                />
              </div>
            </div>
          )}

          {/* Admin Comments / Directive Notes */}
          <div style={{ marginTop: 16 }}>
            <label
              style={{
                display: "block",
                fontSize: 11,
                fontWeight: 600,
                color: "#475569",
                marginBottom: 4,
              }}
            >
              Additional Admin Dispatch Notes (Optional):
            </label>
            <input
              type="text"
              placeholder="e.g., Work Order #4120 assigned to Night Shift Gang"
              value={adminComment}
              onChange={(e) => setAdminComment(e.target.value)}
                  disabled={isResolved || !isAdmin}
              style={{
                width: "100%",
                fontSize: 12,
                padding: "8px 12px",
                borderRadius: 8,
                border: "1px solid #cbd5e1",
                background: isResolved ? "#f8fafc" : "#ffffff",
              }}
            />
          </div>

          {/* Resolution Badge if already resolved */}
          {isResolved && document.adminResolution && (
            <div
              style={{
                marginTop: 18,
                padding: "12px 16px",
                background: "#f0fdf4",
                border: "1px solid #86efac",
                borderRadius: 8,
                fontSize: 11.5,
                color: "#166534",
              }}
            >
              <strong>✓ Resolved by:</strong> {document.adminResolution.approvedBy} on{" "}
              {new Date(document.adminResolution.approvedAt).toLocaleString()} via{" "}
              <strong>{document.adminResolution.modeUsed} MODE</strong>.
            </div>
          )}
        </div>

        {/* Modal Footer Actions */}
        <div
          style={{
            padding: "14px 24px",
            borderTop: "1px solid #e2e8f0",
            background: "#f8fafc",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div style={{ fontSize: 11, color: "#64748b" }}>
            {isResolved
              ? "This document has been resolved and archived."
              : "Submitting approves the technical solution & notifies the uploader."}
          </div>

          <div style={{ display: "flex", gap: 10 }}>
            <button
              type="button"
              onClick={onClose}
              style={{
                padding: "8px 16px",
                borderRadius: 8,
                border: "1px solid #cbd5e1",
                background: "white",
                fontSize: 12,
                fontWeight: 600,
                color: "#475569",
                cursor: "pointer",
              }}
            >
              Close
            </button>

            {isAdmin && !isResolved && (
              <button
                type="button"
                onClick={handleResolveAndSend}
                disabled={isSubmitting}
                style={{
                  padding: "8px 20px",
                  borderRadius: 8,
                  border: "none",
                  background:
                    currentMode === "AUTO"
                      ? "linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%)"
                      : "linear-gradient(135deg, #0d9488 0%, #0f766e 100%)",
                  color: "white",
                  fontSize: 12,
                  fontWeight: 700,
                  cursor: isSubmitting ? "not-allowed" : "pointer",
                  display: "flex",
                  alignItems: "center",
                  gap: 6,
                  boxShadow: "0 4px 12px rgba(37, 99, 235, 0.2)",
                }}
              >
                {isSubmitting ? (
                  "Dispatching..."
                ) : currentMode === "AUTO" ? (
                  <>⚡ Approve & Dispatch AI Solution</>
                ) : (
                  <>✉ Send Final Solution to Department</>
                )}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
