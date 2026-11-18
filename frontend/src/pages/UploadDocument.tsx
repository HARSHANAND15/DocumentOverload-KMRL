import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import { KMRLDepartment, ProcessingMode, KMRLDocument } from "../types";
import { aiService, ScanResult } from "../services/aiService";
import { documentStore } from "../services/documentStore";

interface PresetSample {
  fileName: string;
  fileSizeKb: number;
  expectedDept: KMRLDepartment;
  contentSnippet: string;
}

const PRESET_SAMPLES: PresetSample[] = [
  {
    fileName: "TS04_Bogie2_Brake_Caliper_Thermal_Overheat.pdf",
    fileSizeKb: 3120,
    expectedDept: "Maintenance",
    contentSnippet:
      "Telemetric thermal log: Brake Caliper C2 on Trainset TS-04 bogie 2 reached 152°C on deceleration at Kalamassery. Dragging pad suspected.",
  },
  {
    fileName: "33kV_Traction_Substation_Transformer_Arcing_Report.pdf",
    fileSizeKb: 2450,
    expectedDept: "Engineering",
    contentSnippet:
      "Dissolved gas chromatography analysis in 33kV auxiliary transformer TR-02 reveals acetylene spike (14.2ppm) indicating electrical arcing.",
  },
  {
    fileName: "Edapally_Platform_Screen_Door_Infrared_Sensor_Lag.pdf",
    fileSizeKb: 1720,
    expectedDept: "Signalling & Telecom",
    contentSnippet:
      "PSD Door #7 at Edapally Station experienced 8 interlocking delay events. Optical transceiver lenses smudged with trackside dust.",
  },
  {
    fileName: "Muttom_Depot_Night_Overhaul_Staff_Roster_Grievance.pdf",
    fileSizeKb: 890,
    expectedDept: "HR",
    contentSnippet:
      "Representation submitted by 16 rolling stock technicians regarding night shift scheduling and hazard allowance credit under Section 14.B.",
  },
  {
    fileName: "JLN_Stadium_FM200_Fire_Suppression_Pressure_Drop.pdf",
    fileSizeKb: 1340,
    expectedDept: "Safety",
    contentSnippet:
      "Life safety inspection: Clean agent FM-200 storage cylinder bank in UPS room dropped from nominal 25 bar to 19.8 bar.",
  },
];

export default function UploadDocument() {
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [selectedPreset, setSelectedPreset] = useState<PresetSample | null>(null);
  const [chosenMode, setChosenMode] = useState<ProcessingMode>("AUTO");

  // AI Scanning States
  const [isScanning, setIsScanning] = useState(false);
  const [scanProgressStage, setScanProgressStage] = useState("");
  const [scanPercent, setScanPercent] = useState(0);
  const [scanResult, setScanResult] = useState<ScanResult | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);

  const handleSelectFile = (file: File) => {
    setSelectedFile(file);
    setSelectedPreset(null);
    setScanResult(null);
    setSavedSuccess(false);
  };

  const handlePickPreset = (preset: PresetSample) => {
    setSelectedPreset(preset);
    setSelectedFile(
      new File([preset.contentSnippet], preset.fileName, {
        type: "application/pdf",
      })
    );
    setScanResult(null);
    setSavedSuccess(false);
  };

  const handleTriggerAIScan = async () => {
    if (!selectedFile) return;

    setIsScanning(true);
    setScanPercent(10);
    setScanProgressStage("Initiating secure OCR document extraction...");

    try {
      const fileName = selectedFile.name;
      const snippet = selectedPreset
        ? selectedPreset.contentSnippet
        : `Scanned operational file ${fileName} uploaded for automated department classification and routing.`;

      const result = await aiService.scanDocument(
        fileName,
        snippet,
        chosenMode,
        (stage, pct) => {
          setScanProgressStage(stage);
          setScanPercent(pct);
        }
      );

      setScanResult(result);
    } catch (err) {
      console.error(err);
      alert("AI Scan encountered an error. Please try again.");
    } finally {
      setIsScanning(false);
    }
  };

  const handleSaveAndRoute = () => {
    if (!scanResult || !selectedFile) return;

    setIsSaving(true);
    setTimeout(() => {
      const stored = localStorage.getItem("kmrl_user");
      const user = stored
        ? JSON.parse(stored)
        : {
            name: "KMRL Staff Officer",
            email: "staff@kmrl.co.in",
            role: "employee",
            department: scanResult.detectedDepartment,
          };

      const newDoc: KMRLDocument = {
        id: `KMRL-DOC-${new Date().getFullYear()}-${Math.floor(100 + Math.random() * 900)}`,
        title: scanResult.suggestedTitle,
        originalFileName: selectedFile.name,
        fileType: selectedFile.type || "application/pdf",
        fileSizeKb: Math.round(selectedFile.size / 1024) || 2048,
        detectedDepartment: scanResult.detectedDepartment,
        assignedDepartment: scanResult.detectedDepartment,
        mode: chosenMode,
        status: "Pending",
        confidenceScore: scanResult.confidenceScore,
        aiAnalysis: scanResult.aiAnalysis,
        uploader: {
          name: user.name,
          email: user.email,
          role: user.role,
          department: user.department || scanResult.detectedDepartment,
        },
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      documentStore.addDocument(newDoc);
      setIsSaving(false);
      setSavedSuccess(true);

      setTimeout(() => {
        navigate("/dashboard");
      }, 1200);
    }, 400);
  };

  return (
    <div className="app-shell">
      <Navbar currentPage="Upload Document" />

      <main className="main-wrapper">
        <section className="page-content">
          <div className="page-container" style={{ maxWidth: 960 }}>
            {/* Page Header */}
            <div style={{ marginBottom: 24 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <h1 className="page-title" style={{ margin: 0 }}>
                  Intelligent Document Ingestion & AI Routing
                </h1>
                <span
                  style={{
                    background: "#e0e7ff",
                    color: "#4338ca",
                    padding: "3px 10px",
                    borderRadius: 20,
                    fontSize: 11,
                    fontWeight: 700,
                  }}
                >
                  ⚡ GROQ LLM SCANNER
                </span>
              </div>
              <div className="page-subtitle" style={{ marginTop: 4 }}>
                Upload any technical report, grievance petition, or maintenance log. AI will automatically scan the content, detect the department, and formulate the solution.
              </div>
            </div>

            {/* Step 1: Mode Pre-selection Card */}
            <div
              className="kmrl-card mb-4"
              style={{
                padding: "16px 20px",
                borderLeft:
                  chosenMode === "AUTO" ? "4px solid #2563eb" : "4px solid #0d9488",
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  flexWrap: "wrap",
                  gap: 12,
                }}
              >
                <div>
                  <strong style={{ fontSize: 13, color: "#0f172a" }}>
                    Select Processing Handling Mode:
                  </strong>
                  <div style={{ fontSize: 11.5, color: "#64748b", marginTop: 2 }}>
                    {chosenMode === "AUTO"
                      ? "⚡ AUTO MODE: AI directly generates a Problem Statement + Technical Solution for rapid approval."
                      : "✍ MANUAL MODE: AI generates a complete Executive Summary so Admin can define custom directives."}
                  </div>
                </div>

                <div
                  style={{
                    display: "inline-flex",
                    background: "#f1f5f9",
                    padding: 4,
                    borderRadius: 10,
                  }}
                >
                  <button
                    type="button"
                    onClick={() => setChosenMode("AUTO")}
                    style={{
                      border: "none",
                      padding: "8px 16px",
                      borderRadius: 8,
                      fontSize: 12,
                      fontWeight: 700,
                      cursor: "pointer",
                      background: chosenMode === "AUTO" ? "#2563eb" : "transparent",
                      color: chosenMode === "AUTO" ? "#ffffff" : "#64748b",
                      transition: "all 0.15s",
                    }}
                  >
                    ⚡ AUTO MODE (AI Solution)
                  </button>

                  <button
                    type="button"
                    onClick={() => setChosenMode("MANUAL")}
                    style={{
                      border: "none",
                      padding: "8px 16px",
                      borderRadius: 8,
                      fontSize: 12,
                      fontWeight: 700,
                      cursor: "pointer",
                      background: chosenMode === "MANUAL" ? "#0d9488" : "transparent",
                      color: chosenMode === "MANUAL" ? "#ffffff" : "#64748b",
                      transition: "all 0.15s",
                    }}
                  >
                    ✍ MANUAL MODE (Executive Summary)
                  </button>
                </div>
              </div>
            </div>

            {/* Drag & Drop Upload Zone */}
            <div
              className="kmrl-card mb-4"
              style={{
                border: "2px dashed #93c5fd",
                borderRadius: 14,
                padding: "36px 20px",
                textAlign: "center",
                background: selectedFile ? "#f8fafc" : "#ffffff",
                cursor: "pointer",
                transition: "all 0.2s",
              }}
              onDragOver={(e) => {
                e.preventDefault();
                e.currentTarget.style.borderColor = "#2563eb";
                e.currentTarget.style.background = "#eff6ff";
              }}
              onDragLeave={(e) => {
                e.preventDefault();
                e.currentTarget.style.borderColor = "#93c5fd";
                e.currentTarget.style.background = "#ffffff";
              }}
              onDrop={(e) => {
                e.preventDefault();
                e.currentTarget.style.borderColor = "#93c5fd";
                e.currentTarget.style.background = "#ffffff";
                if (e.dataTransfer.files && e.dataTransfer.files[0]) {
                  handleSelectFile(e.dataTransfer.files[0]);
                }
              }}
              onClick={() => fileInputRef.current?.click()}
            >
              <div
                style={{
                  width: 58,
                  height: 58,
                  borderRadius: "50%",
                  background: "#eff6ff",
                  color: "#2563eb",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 26,
                  margin: "0 auto 14px",
                }}
              >
                ↥
              </div>

              <h3 style={{ fontSize: 16, fontWeight: 700, color: "#0f172a", marginBottom: 6 }}>
                Drag & Drop technical document or PDF here
              </h3>
              <p style={{ fontSize: 12, color: "#64748b", margin: "0 0 14px" }}>
                or <span style={{ color: "#2563eb", textDecoration: "underline" }}>browse files</span> from your workstation
              </p>

              <div
                style={{
                  display: "flex",
                  gap: 8,
                  justifyContent: "center",
                  marginBottom: 10,
                }}
              >
                {["PDF", "DOCX", "XLSX", "PNG", "TXT"].map((ext) => (
                  <span
                    key={ext}
                    style={{
                      background: "#f1f5f9",
                      color: "#475569",
                      padding: "2px 8px",
                      borderRadius: 4,
                      fontSize: 10,
                      fontWeight: 600,
                    }}
                  >
                    .{ext}
                  </span>
                ))}
              </div>

              <small style={{ fontSize: 10.5, color: "#94a3b8" }}>
                Supports engineering schematics, maintenance audits, and telemetry up to 50MB
              </small>

              <input
                ref={fileInputRef}
                type="file"
                hidden
                accept=".pdf,.docx,.xlsx,.txt,.png,.jpg"
                onChange={(e) => {
                  if (e.target.files && e.target.files[0]) {
                    handleSelectFile(e.target.files[0]);
                  }
                }}
              />
            </div>

            {/* Quick Demo Sample Files */}
            <div className="kmrl-card mb-4" style={{ padding: "16px 20px" }}>
              <div style={{ fontSize: 12, fontWeight: 700, color: "#334155", marginBottom: 10 }}>
                💡 Or test with official KMRL sample reports (1-click test):
              </div>

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
                  gap: 10,
                }}
              >
                {PRESET_SAMPLES.map((preset) => {
                  const isSelected = selectedPreset?.fileName === preset.fileName;
                  return (
                    <div
                      key={preset.fileName}
                      onClick={(e) => {
                        e.stopPropagation();
                        handlePickPreset(preset);
                      }}
                      style={{
                        padding: "10px 12px",
                        borderRadius: 8,
                        background: isSelected ? "#eff6ff" : "#f8fafc",
                        border: isSelected ? "1.5px solid #2563eb" : "1px solid #e2e8f0",
                        cursor: "pointer",
                        transition: "all 0.15s",
                      }}
                    >
                      <div
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                          marginBottom: 4,
                        }}
                      >
                        <span
                          style={{
                            background: "#e2e8f0",
                            color: "#334155",
                            padding: "1px 6px",
                            borderRadius: 4,
                            fontSize: 9.5,
                            fontWeight: 700,
                          }}
                        >
                          {preset.expectedDept}
                        </span>
                        <span style={{ fontSize: 10, color: "#64748b" }}>
                          {(preset.fileSizeKb / 1024).toFixed(1)} MB
                        </span>
                      </div>
                      <div
                        style={{
                          fontSize: 11.5,
                          fontWeight: 600,
                          color: "#0f172a",
                          whiteSpace: "nowrap",
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                        }}
                      >
                        📄 {preset.fileName}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Selected File & Action Banner */}
            {selectedFile && !scanResult && !isScanning && (
              <div
                className="kmrl-card mb-4"
                style={{
                  padding: "16px 20px",
                  background: "#f0fdf4",
                  border: "1px solid #86efac",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  flexWrap: "wrap",
                  gap: 12,
                }}
              >
                <div>
                  <div style={{ fontSize: 10.5, color: "#166534", fontWeight: 700 }}>
                    FILE READY FOR SCANNING
                  </div>
                  <strong style={{ fontSize: 14, color: "#14532d" }}>
                    📄 {selectedFile.name}
                  </strong>
                  <div style={{ fontSize: 11, color: "#15803d", marginTop: 2 }}>
                    Size: {(selectedFile.size / 1024).toFixed(1)} KB • Target Mode:{" "}
                    <strong>{chosenMode} MODE</strong>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleTriggerAIScan}
                  className="btn-kmrl"
                  style={{
                    padding: "10px 24px",
                    borderRadius: 8,
                    fontSize: 13,
                    fontWeight: 700,
                    background: "linear-gradient(135deg, #16a34a 0%, #15803d 100%)",
                    color: "white",
                    display: "flex",
                    alignItems: "center",
                    gap: 8,
                    border: "none",
                    boxShadow: "0 4px 12px rgba(22, 163, 74, 0.25)",
                    cursor: "pointer",
                  }}
                >
                  <span>⚡</span> Start AI Document Scan & Routing →
                </button>
              </div>
            )}

            {/* Scanning Progress Animation */}
            {isScanning && (
              <div
                className="kmrl-card mb-4"
                style={{
                  padding: "28px 24px",
                  textAlign: "center",
                  background: "#f8fafc",
                }}
              >
                <div style={{ fontSize: 32, marginBottom: 8 }} className="spinner-border text-primary" role="status">
                  <span className="visually-hidden">Loading...</span>
                </div>
                <h4 style={{ fontSize: 16, fontWeight: 700, color: "#0f172a", marginTop: 12, marginBottom: 6 }}>
                  {scanProgressStage}
                </h4>
                <div style={{ fontSize: 12, color: "#64748b", marginBottom: 14 }}>
                  Scanning via Groq LLM Inference Engine & KMRL Taxonomy Classifier
                </div>

                <div
                  style={{
                    maxWidth: 420,
                    margin: "0 auto",
                    height: 8,
                    background: "#e2e8f0",
                    borderRadius: 10,
                    overflow: "hidden",
                  }}
                >
                  <div
                    style={{
                      height: "100%",
                      width: `${scanPercent}%`,
                      background: "linear-gradient(90deg, #2563eb, #3b82f6)",
                      transition: "width 0.3s ease",
                    }}
                  />
                </div>
              </div>
            )}

            {/* Scan Results Card */}
            {scanResult && (
              <div
                className="kmrl-card mb-4"
                style={{
                  border: "2px solid #2563eb",
                  borderRadius: 12,
                  overflow: "hidden",
                }}
              >
                <div
                  style={{
                    padding: "16px 22px",
                    background: "linear-gradient(135deg, #173f78 0%, #1e4b8f 100%)",
                    color: "white",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                  }}
                >
                  <div>
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <span
                        style={{
                          background: "#10b981",
                          color: "white",
                          padding: "2px 8px",
                          borderRadius: 10,
                          fontSize: 10,
                          fontWeight: 700,
                        }}
                      >
                        ✓ AI SCAN COMPLETE
                      </span>
                      <span style={{ fontSize: 11, opacity: 0.9 }}>
                        {Math.round(scanResult.confidenceScore * 100)}% Confidence Match
                      </span>
                    </div>
                    <h3 style={{ fontSize: 17, fontWeight: 700, margin: "6px 0 0" }}>
                      {scanResult.suggestedTitle}
                    </h3>
                  </div>

                  <div
                    style={{
                      background: "rgba(255,255,255,0.15)",
                      padding: "6px 14px",
                      borderRadius: 8,
                      textAlign: "right",
                    }}
                  >
                    <div style={{ fontSize: 10, opacity: 0.8 }}>AUTO-ROUTED TO:</div>
                    <strong style={{ fontSize: 14, color: "#ffffff" }}>
                      {scanResult.detectedDepartment}
                    </strong>
                  </div>
                </div>

                <div style={{ padding: "20px 24px" }}>
                  {/* Mode details */}
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      marginBottom: 16,
                      background: "#f1f5f9",
                      padding: "8px 14px",
                      borderRadius: 8,
                    }}
                  >
                    <div style={{ fontSize: 12 }}>
                      Mode Applied: <strong>{chosenMode} MODE</strong>
                    </div>

                    <div style={{ display: "flex", gap: 6 }}>
                      <button
                        type="button"
                        onClick={() => {
                          const newMode = chosenMode === "AUTO" ? "MANUAL" : "AUTO";
                          setChosenMode(newMode);
                        }}
                        style={{
                          border: "1px solid #cbd5e1",
                          background: "white",
                          padding: "4px 10px",
                          borderRadius: 6,
                          fontSize: 11,
                          fontWeight: 600,
                          cursor: "pointer",
                        }}
                      >
                        ⇄ Switch to {chosenMode === "AUTO" ? "MANUAL" : "AUTO"} Mode
                      </button>
                    </div>
                  </div>

                  {chosenMode === "AUTO" ? (
                    <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                      <div
                        style={{
                          background: "#fff7ed",
                          border: "1px solid #fed7aa",
                          padding: "12px 16px",
                          borderRadius: 8,
                        }}
                      >
                        <strong style={{ color: "#9a3412", fontSize: 12, display: "block", marginBottom: 4 }}>
                          ⚠️ AI-Detected Problem Statement:
                        </strong>
                        <p style={{ margin: 0, fontSize: 12.5, color: "#431407" }}>
                          {scanResult.aiAnalysis.problemStatement}
                        </p>
                      </div>

                      <div
                        style={{
                          background: "#f0fdf4",
                          border: "1px solid #bbf7d0",
                          padding: "12px 16px",
                          borderRadius: 8,
                        }}
                      >
                        <strong style={{ color: "#166534", fontSize: 12, display: "block", marginBottom: 4 }}>
                          💡 AI-Generated Technical Solution:
                        </strong>
                        <pre
                          style={{
                            margin: 0,
                            fontSize: 12,
                            color: "#14532d",
                            whiteSpace: "pre-wrap",
                            fontFamily: "inherit",
                          }}
                        >
                          {scanResult.aiAnalysis.suggestedSolution}
                        </pre>
                      </div>
                    </div>
                  ) : (
                    <div
                      style={{
                        background: "#eff6ff",
                        border: "1px solid #bfdbfe",
                        padding: "14px 18px",
                        borderRadius: 8,
                      }}
                    >
                      <strong style={{ color: "#1e40af", fontSize: 12, display: "block", marginBottom: 4 }}>
                        📋 AI-Generated Complete Summary (For Admin Decision):
                      </strong>
                      <p style={{ margin: 0, fontSize: 12.5, color: "#1e3a8a", lineHeight: 1.6 }}>
                        {scanResult.aiAnalysis.summary}
                      </p>
                    </div>
                  )}

                  {/* Submission Success Toast */}
                  {savedSuccess && (
                    <div
                      style={{
                        marginTop: 16,
                        background: "#ecfdf5",
                        color: "#065f46",
                        padding: "12px 16px",
                        borderRadius: 8,
                        fontSize: 12,
                        fontWeight: 700,
                        border: "1px solid #a7f3d0",
                        display: "flex",
                        alignItems: "center",
                        gap: 8,
                      }}
                    >
                      <span>✓</span> Successfully saved! Document routed to {scanResult.detectedDepartment}. Redirecting to Dashboard...
                    </div>
                  )}

                  {/* Action buttons */}
                  {!savedSuccess && (
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "flex-end",
                        gap: 12,
                        marginTop: 20,
                        paddingTop: 16,
                        borderTop: "1px solid #e2e8f0",
                      }}
                    >
                      <button
                        type="button"
                        onClick={() => setScanResult(null)}
                        style={{
                          padding: "8px 16px",
                          borderRadius: 8,
                          border: "1px solid #cbd5e1",
                          background: "white",
                          fontSize: 12,
                          fontWeight: 600,
                          cursor: "pointer",
                        }}
                      >
                        Rescan / Cancel
                      </button>

                      <button
                        type="button"
                        onClick={handleSaveAndRoute}
                        disabled={isSaving}
                        className="btn-kmrl"
                        style={{
                          padding: "9px 24px",
                          borderRadius: 8,
                          fontSize: 12,
                          fontWeight: 700,
                          cursor: isSaving ? "not-allowed" : "pointer",
                        }}
                      >
                        {isSaving
                          ? "Routing & Saving..."
                          : `Confirm & Route to ${scanResult.detectedDepartment} →`}
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}