import { FormEvent, useMemo, useState } from "react";
import PageLayout from "../components/PageLayout";
import {
  KMRLDepartment,
  KMRLDocument,
  KMRLDocumentStatus,
} from "../types";
import { listKMRLDocuments } from "../services/document.service";

const departments: KMRLDepartment[] = [
  "Engineering",
  "Maintenance",
  "Operations",
  "HR",
  "Safety",
  "Signalling & Telecom",
];

const examples = [
  "equipment maintenance",
  "safety inspection",
  "engineering report",
  "OCR processing",
];

const statusOptions: Array<"All" | KMRLDocumentStatus> = [
  "All",
  "Pending",
  "Processing",
  "Resolved",
];

const statusStyles: Record<
  KMRLDocumentStatus,
  { background: string; color: string; border: string }
> = {
  Pending: { background: "#fff7ed", color: "#c2410c", border: "#fed7aa" },
  Processing: { background: "#eff6ff", color: "#1d4ed8", border: "#bfdbfe" },
  Resolved: { background: "#ecfdf5", color: "#047857", border: "#a7f3d0" },
};

const formatDate = (value: string) => {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "Recently updated";

  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
};

const getConfidence = (document: KMRLDocument) => {
  const rawConfidence = document.confidenceScore ?? document.aiAnalysis.confidenceScore;
  const percentage = rawConfidence <= 1 ? rawConfidence * 100 : rawConfidence;
  return Math.max(0, Math.min(100, Math.round(percentage)));
};

const getSummary = (document: KMRLDocument) =>
  document.aiAnalysis.summary ||
  document.aiAnalysis.problemStatement ||
  document.adminResolution?.approvedSolution ||
  "The document is available in the KMRL registry. Open its workflow to review the complete record.";

export default function SmartSearch() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<KMRLDocument[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [error, setError] = useState("");
  const [departmentFilter, setDepartmentFilter] = useState<"All" | KMRLDepartment>(
    "All"
  );
  const [statusFilter, setStatusFilter] = useState<"All" | KMRLDocumentStatus>("All");

  const filteredResults = useMemo(
    () =>
      results.filter(
        (document) =>
          (departmentFilter === "All" ||
            document.assignedDepartment === departmentFilter) &&
          (statusFilter === "All" || document.status === statusFilter)
      ),
    [departmentFilter, results, statusFilter]
  );

  const resultStats = useMemo(
    () => ({
      total: results.length,
      resolved: results.filter((document) => document.status === "Resolved").length,
      processing: results.filter((document) => document.status === "Processing").length,
    }),
    [results]
  );

  const runSearch = async (searchTerm = query) => {
    const normalizedTerm = searchTerm.trim();

    setQuery(searchTerm);
    setError("");
    setHasSearched(true);
    setIsSearching(true);

    try {
      setResults(await listKMRLDocuments(normalizedTerm || undefined));
    } catch (requestError: unknown) {
      const apiError = requestError as {
        response?: { data?: { message?: string } };
      };

      setResults([]);
      setError(
        apiError.response?.data?.message ||
          "Search is unavailable. Please check the backend connection and try again."
      );
    } finally {
      setIsSearching(false);
    }
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void runSearch();
  };

  const clearFilters = () => {
    setDepartmentFilter("All");
    setStatusFilter("All");
  };

  const hasActiveFilters = departmentFilter !== "All" || statusFilter !== "All";

  return (
    <PageLayout currentPage="Smart Search">
      <div style={{ maxWidth: 1180, margin: "0 auto", paddingBottom: 40 }}>
        <section
          style={{
            position: "relative",
            overflow: "hidden",
            borderRadius: 22,
            padding: "34px clamp(22px, 5vw, 52px)",
            background:
              "linear-gradient(122deg, #071a35 0%, #123d78 54%, #13688d 135%)",
            boxShadow: "0 20px 44px rgba(9, 35, 78, 0.18)",
            color: "#ffffff",
          }}
        >
          <div
            aria-hidden="true"
            style={{
              position: "absolute",
              width: 310,
              height: 310,
              borderRadius: "50%",
              top: -185,
              right: -85,
              background: "rgba(79, 190, 233, 0.2)",
            }}
          />
          <div
            aria-hidden="true"
            style={{
              position: "absolute",
              width: 210,
              height: 210,
              borderRadius: "50%",
              bottom: -150,
              left: "38%",
              border: "1px solid rgba(255, 255, 255, 0.16)",
            }}
          />

          <div style={{ position: "relative", maxWidth: 850 }}>
            <div
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 7,
                padding: "6px 10px",
                borderRadius: 999,
                border: "1px solid rgba(191, 219, 254, 0.38)",
                background: "rgba(255, 255, 255, 0.11)",
                fontSize: 10,
                fontWeight: 800,
                letterSpacing: "0.08em",
                textTransform: "uppercase",
              }}
            >
              Live KMRL registry
            </div>
            <h1
              style={{
                margin: "15px 0 8px",
                fontSize: "clamp(29px, 4vw, 42px)",
                lineHeight: 1.1,
                letterSpacing: "-0.03em",
                fontWeight: 800,
              }}
            >
              Find the right document, faster.
            </h1>
            <p
              style={{
                margin: 0,
                color: "#dbeafe",
                maxWidth: 650,
                lineHeight: 1.65,
                fontSize: 14,
              }}
            >
              Search authenticated KMRL documents by title, metadata, department, and
              AI-generated context.
            </p>

            <form
              onSubmit={handleSubmit}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 10,
                marginTop: 25,
                padding: 7,
                borderRadius: 14,
                background: "#ffffff",
                boxShadow: "0 10px 25px rgba(3, 18, 42, 0.28)",
              }}
            >
              <span
                aria-hidden="true"
                style={{
                  width: 32,
                  height: 32,
                  display: "grid",
                  placeItems: "center",
                  flex: "0 0 auto",
                  borderRadius: 9,
                  background: "#eff6ff",
                  color: "#2563eb",
                  fontSize: 17,
                  fontWeight: 800,
                }}
              >
                Q
              </span>
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search documents, equipment, incidents, reports..."
                aria-label="Search documents"
                style={{
                  minWidth: 0,
                  width: "100%",
                  border: 0,
                  outline: 0,
                  color: "#0f172a",
                  background: "transparent",
                  fontSize: 14,
                  padding: "10px 2px",
                }}
              />
              <button
                type="submit"
                disabled={isSearching}
                style={{
                  flex: "0 0 auto",
                  border: 0,
                  borderRadius: 10,
                  padding: "11px 18px",
                  background: isSearching ? "#94a3b8" : "#1d4ed8",
                  color: "#ffffff",
                  cursor: isSearching ? "wait" : "pointer",
                  fontSize: 12,
                  fontWeight: 800,
                  boxShadow: "0 4px 10px rgba(29, 78, 216, 0.28)",
                }}
              >
                {isSearching ? "Searching..." : "Search"}
              </button>
            </form>

            <div
              style={{
                display: "flex",
                alignItems: "center",
                flexWrap: "wrap",
                gap: 8,
                marginTop: 15,
              }}
            >
              <span style={{ color: "#bfdbfe", fontSize: 11, fontWeight: 700 }}>
                Try a search:
              </span>
              {examples.map((example) => (
                <button
                  key={example}
                  type="button"
                  onClick={() => void runSearch(example)}
                  style={{
                    border: "1px solid rgba(219, 234, 254, 0.38)",
                    borderRadius: 999,
                    padding: "6px 10px",
                    background: "rgba(255, 255, 255, 0.09)",
                    color: "#ffffff",
                    cursor: "pointer",
                    fontSize: 11,
                    lineHeight: 1,
                  }}
                >
                  {example}
                </button>
              ))}
            </div>
          </div>
        </section>

        <section
          aria-label="Search capabilities"
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))",
            gap: 14,
            marginTop: 20,
          }}
        >
          {[
            ["Authenticated results", "Search only records your KMRL account can access.", "Secure"],
            ["Metadata aware", "Match titles, indexed content and document context.", "Indexed"],
            ["AI-assisted review", "See the available AI summary with every result.", "AI ready"],
          ].map(([title, description, badge], index) => (
            <div
              key={title}
              style={{
                display: "flex",
                gap: 12,
                alignItems: "flex-start",
                padding: 17,
                border: "1px solid #e2e8f0",
                borderRadius: 15,
                background: "#ffffff",
                boxShadow: "0 7px 18px rgba(15, 23, 42, 0.045)",
              }}
            >
              <span
                aria-hidden="true"
                style={{
                  display: "grid",
                  placeItems: "center",
                  width: 34,
                  height: 34,
                  flex: "0 0 auto",
                  borderRadius: 10,
                  background: index === 0 ? "#eff6ff" : index === 1 ? "#ecfdf5" : "#f5f3ff",
                  color: index === 0 ? "#2563eb" : index === 1 ? "#059669" : "#7c3aed",
                  fontSize: 10,
                  fontWeight: 900,
                }}
              >
                {badge.slice(0, 2).toUpperCase()}
              </span>
              <div>
                <div style={{ color: "#0f172a", fontSize: 12.5, fontWeight: 800 }}>{title}</div>
                <p style={{ margin: "4px 0 0", color: "#64748b", fontSize: 11, lineHeight: 1.45 }}>
                  {description}
                </p>
              </div>
            </div>
          ))}
        </section>

        <section
          style={{
            marginTop: 22,
            padding: "20px clamp(18px, 3vw, 28px)",
            border: "1px solid #e2e8f0",
            borderRadius: 18,
            background: "#ffffff",
            boxShadow: "0 9px 24px rgba(15, 23, 42, 0.055)",
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "flex-start",
              gap: 16,
              flexWrap: "wrap",
            }}
          >
            <div>
              <div style={{ color: "#0f172a", fontSize: 16, fontWeight: 800 }}>Refine results</div>
              <p style={{ margin: "4px 0 0", color: "#64748b", fontSize: 12 }}>
                Narrow the latest live search without running a new query.
              </p>
            </div>
            {hasSearched && (
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 7,
                  color: "#475569",
                  fontSize: 11,
                  fontWeight: 700,
                }}
              >
                <span
                  style={{
                    width: 7,
                    height: 7,
                    borderRadius: "50%",
                    background: error ? "#ef4444" : "#10b981",
                  }}
                />
                {error ? "Search needs attention" : "Live API results"}
              </div>
            )}
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
              gap: 13,
              marginTop: 17,
            }}
          >
            <label style={{ display: "grid", gap: 6, color: "#475569", fontSize: 11, fontWeight: 800 }}>
              Department
              <select
                value={departmentFilter}
                onChange={(event) =>
                  setDepartmentFilter(event.target.value as "All" | KMRLDepartment)
                }
                style={{
                  width: "100%",
                  border: "1px solid #cbd5e1",
                  borderRadius: 9,
                  padding: "10px 11px",
                  background: "#ffffff",
                  color: "#0f172a",
                  fontSize: 12,
                  outlineColor: "#2563eb",
                }}
              >
                <option value="All">All departments</option>
                {departments.map((department) => (
                  <option key={department} value={department}>
                    {department}
                  </option>
                ))}
              </select>
            </label>

            <div style={{ display: "grid", gap: 6 }}>
              <span style={{ color: "#475569", fontSize: 11, fontWeight: 800 }}>Workflow status</span>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 7 }}>
                {statusOptions.map((status) => {
                  const isSelected = statusFilter === status;
                  return (
                    <button
                      key={status}
                      type="button"
                      onClick={() => setStatusFilter(status)}
                      style={{
                        border: isSelected ? "1px solid #1d4ed8" : "1px solid #cbd5e1",
                        borderRadius: 8,
                        padding: "9px 10px",
                        background: isSelected ? "#eff6ff" : "#ffffff",
                        color: isSelected ? "#1d4ed8" : "#475569",
                        cursor: "pointer",
                        fontSize: 11,
                        fontWeight: 800,
                      }}
                    >
                      {status}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={clearFilters}
              style={{
                marginTop: 14,
                padding: 0,
                border: 0,
                background: "transparent",
                color: "#2563eb",
                cursor: "pointer",
                fontSize: 11,
                fontWeight: 800,
              }}
            >
              Clear filters
            </button>
          )}
        </section>

        {error && (
          <section
            role="alert"
            style={{
              display: "flex",
              gap: 12,
              alignItems: "flex-start",
              marginTop: 20,
              padding: 17,
              border: "1px solid #fecaca",
              borderRadius: 14,
              background: "#fef2f2",
              color: "#991b1b",
            }}
          >
            <span style={{ fontWeight: 900 }}>!</span>
            <div>
              <div style={{ fontSize: 12.5, fontWeight: 800 }}>Unable to search the registry</div>
              <p style={{ margin: "4px 0 0", fontSize: 12, lineHeight: 1.5 }}>{error}</p>
              <button
                type="button"
                onClick={() => void runSearch()}
                style={{
                  marginTop: 10,
                  border: 0,
                  padding: 0,
                  background: "transparent",
                  color: "#b91c1c",
                  cursor: "pointer",
                  fontSize: 11,
                  fontWeight: 900,
                  textDecoration: "underline",
                }}
              >
                Try again
              </button>
            </div>
          </section>
        )}

        {!hasSearched && !error && (
          <section
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
              gap: 14,
              marginTop: 20,
            }}
          >
            {[
              ["Search scope", "Your account permissions determine what appears here."],
              ["Smart context", "Use specific asset names, departments, or incident terms."],
              ["Ready when you are", "Start with a query above or browse the full registry."],
            ].map(([label, copy]) => (
              <div
                key={label}
                style={{
                  padding: 18,
                  border: "1px dashed #cbd5e1",
                  borderRadius: 14,
                  background: "rgba(255, 255, 255, 0.66)",
                }}
              >
                <div style={{ color: "#173f78", fontSize: 12, fontWeight: 900 }}>{label}</div>
                <p style={{ margin: "6px 0 0", color: "#64748b", fontSize: 11.5, lineHeight: 1.55 }}>
                  {copy}
                </p>
              </div>
            ))}
          </section>
        )}

        {hasSearched && !error && (
          <section style={{ marginTop: 22 }} aria-live="polite">
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))",
                gap: 12,
                marginBottom: 16,
              }}
            >
              {[
                ["Results returned", resultStats.total, "#173f78", "#eff6ff"],
                ["Visible after filters", filteredResults.length, "#0f766e", "#ecfdf5"],
                ["Resolved records", resultStats.resolved, "#047857", "#ecfdf5"],
                ["In progress", resultStats.processing, "#1d4ed8", "#eff6ff"],
              ].map(([label, value, color, background]) => (
                <div
                  key={String(label)}
                  style={{
                    padding: "14px 16px",
                    border: "1px solid #e2e8f0",
                    borderRadius: 13,
                    background: String(background),
                  }}
                >
                  <div style={{ color: "#64748b", fontSize: 10.5, fontWeight: 800, textTransform: "uppercase", letterSpacing: "0.04em" }}>
                    {label}
                  </div>
                  <div style={{ color: String(color), marginTop: 3, fontSize: 24, fontWeight: 900 }}>
                    {value}
                  </div>
                </div>
              ))}
            </div>

            <div
              style={{
                overflow: "hidden",
                border: "1px solid #e2e8f0",
                borderRadius: 18,
                background: "#ffffff",
                boxShadow: "0 9px 24px rgba(15, 23, 42, 0.055)",
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  gap: 12,
                  padding: "17px 20px",
                  borderBottom: "1px solid #e2e8f0",
                }}
              >
                <div>
                  <h2 style={{ margin: 0, color: "#0f172a", fontSize: 16, fontWeight: 850 }}>
                    Search results
                  </h2>
                  <p style={{ margin: "3px 0 0", color: "#64748b", fontSize: 11.5 }}>
                    {isSearching
                      ? "Refreshing live results..."
                      : `${filteredResults.length} matching ${filteredResults.length === 1 ? "document" : "documents"}`}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => void runSearch("")}
                  disabled={isSearching}
                  style={{
                    border: "1px solid #bfdbfe",
                    borderRadius: 8,
                    padding: "8px 10px",
                    background: "#eff6ff",
                    color: "#1d4ed8",
                    cursor: isSearching ? "wait" : "pointer",
                    fontSize: 11,
                    fontWeight: 800,
                  }}
                >
                  Browse all
                </button>
              </div>

              {isSearching ? (
                <div style={{ padding: "39px 20px", textAlign: "center" }}>
                  <div
                    style={{
                      width: 30,
                      height: 30,
                      margin: "0 auto 12px",
                      border: "3px solid #dbeafe",
                      borderTopColor: "#2563eb",
                      borderRadius: "50%",
                      animation: "spin 0.9s linear infinite",
                    }}
                  />
                  <div style={{ color: "#334155", fontSize: 12, fontWeight: 800 }}>
                    Searching the KMRL registry
                  </div>
                  <p style={{ margin: "5px 0 0", color: "#94a3b8", fontSize: 11 }}>
                    Matching titles and indexed document metadata.
                  </p>
                </div>
              ) : filteredResults.length === 0 ? (
                <div style={{ padding: "45px 24px", textAlign: "center" }}>
                  <div
                    style={{
                      width: 48,
                      height: 48,
                      display: "grid",
                      placeItems: "center",
                      margin: "0 auto 12px",
                      borderRadius: 14,
                      background: "#eff6ff",
                      color: "#2563eb",
                      fontWeight: 900,
                    }}
                  >
                    0
                  </div>
                  <div style={{ color: "#0f172a", fontSize: 14, fontWeight: 850 }}>
                    {results.length === 0
                      ? "No documents matched this search"
                      : "No documents match the selected filters"}
                  </div>
                  <p style={{ maxWidth: 420, margin: "7px auto 0", color: "#64748b", fontSize: 12, lineHeight: 1.55 }}>
                    {results.length === 0
                      ? "Try a broader keyword, search an asset name, or browse the full registry."
                      : "Clear one or more filters to bring matching documents back into view."}
                  </p>
                  <div style={{ display: "flex", justifyContent: "center", gap: 10, marginTop: 15 }}>
                    {hasActiveFilters && (
                      <button
                        type="button"
                        onClick={clearFilters}
                        style={{
                          border: "1px solid #bfdbfe",
                          borderRadius: 8,
                          padding: "8px 11px",
                          background: "#eff6ff",
                          color: "#1d4ed8",
                          cursor: "pointer",
                          fontSize: 11,
                          fontWeight: 800,
                        }}
                      >
                        Clear filters
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => void runSearch("")}
                      style={{
                        border: "1px solid #1d4ed8",
                        borderRadius: 8,
                        padding: "8px 11px",
                        background: "#1d4ed8",
                        color: "#ffffff",
                        cursor: "pointer",
                        fontSize: 11,
                        fontWeight: 800,
                      }}
                    >
                      Browse full registry
                    </button>
                  </div>
                </div>
              ) : (
                <div style={{ display: "grid" }}>
                  {filteredResults.map((document, index) => {
                    const statusStyle = statusStyles[document.status];
                    const confidence = getConfidence(document);
                    const summary = getSummary(document);

                    return (
                      <article
                        key={document.id}
                        style={{
                          display: "grid",
                          gridTemplateColumns: "minmax(0, 1fr) auto",
                          gap: 20,
                          alignItems: "center",
                          padding: "19px 20px",
                          borderTop: index === 0 ? 0 : "1px solid #eef2f7",
                        }}
                      >
                        <div style={{ minWidth: 0 }}>
                          <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
                            <span
                              style={{
                                border: `1px solid ${statusStyle.border}`,
                                borderRadius: 999,
                                padding: "4px 8px",
                                background: statusStyle.background,
                                color: statusStyle.color,
                                fontSize: 10,
                                fontWeight: 850,
                              }}
                            >
                              {document.status}
                            </span>
                            <span
                              style={{
                                color: "#64748b",
                                fontSize: 10.5,
                                fontWeight: 750,
                              }}
                            >
                              {document.assignedDepartment}
                            </span>
                            <span style={{ color: "#cbd5e1", fontSize: 11 }}>|</span>
                            <span style={{ color: "#64748b", fontSize: 10.5 }}>
                              Updated {formatDate(document.updatedAt)}
                            </span>
                          </div>
                          <h3
                            style={{
                              overflow: "hidden",
                              margin: "9px 0 4px",
                              color: "#0f172a",
                              textOverflow: "ellipsis",
                              whiteSpace: "nowrap",
                              fontSize: 14.5,
                              fontWeight: 850,
                            }}
                            title={document.title}
                          >
                            {document.title}
                          </h3>
                          <p
                            style={{
                              display: "-webkit-box",
                              overflow: "hidden",
                              margin: 0,
                              color: "#64748b",
                              lineHeight: 1.5,
                              fontSize: 11.5,
                              WebkitBoxOrient: "vertical",
                              WebkitLineClamp: 2,
                            }}
                          >
                            {summary}
                          </p>
                          <div
                            style={{
                              display: "flex",
                              flexWrap: "wrap",
                              gap: "5px 13px",
                              marginTop: 10,
                              color: "#64748b",
                              fontSize: 10.5,
                            }}
                          >
                            <span>{document.originalFileName}</span>
                            <span>{document.fileSizeKb ? `${document.fileSizeKb} KB` : "File size unavailable"}</span>
                            <span>Owner: {document.uploader.name}</span>
                          </div>
                        </div>

                        <div
                          style={{
                            minWidth: 87,
                            padding: "10px 11px",
                            border: "1px solid #e2e8f0",
                            borderRadius: 11,
                            background: "#f8fafc",
                            textAlign: "center",
                          }}
                        >
                          <div style={{ color: "#64748b", fontSize: 9.5, fontWeight: 800, textTransform: "uppercase" }}>
                            AI confidence
                          </div>
                          <div style={{ marginTop: 3, color: "#173f78", fontSize: 17, fontWeight: 900 }}>
                            {confidence}%
                          </div>
                          <div
                            aria-label={`${confidence}% AI confidence`}
                            style={{
                              height: 4,
                              overflow: "hidden",
                              marginTop: 6,
                              borderRadius: 99,
                              background: "#dbeafe",
                            }}
                          >
                            <div
                              style={{
                                width: `${confidence}%`,
                                height: "100%",
                                borderRadius: "inherit",
                                background: "#2563eb",
                              }}
                            />
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </div>
          </section>
        )}

        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    </PageLayout>
  );
}
