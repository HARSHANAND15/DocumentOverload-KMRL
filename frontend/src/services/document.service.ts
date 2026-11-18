import api from "./api";
import {
  AIAnalysis,
  KMRLDepartment,
  KMRLDocument,
  KMRLDocumentStatus,
  ProcessingMode,
} from "../types";

const departments: KMRLDepartment[] = [
  "Engineering",
  "Maintenance",
  "Operations",
  "HR",
  "Safety",
  "Signalling & Telecom",
];

export interface DocumentUploadInput {
  file: File;
  title: string;
  tags?: string[];
  mode: ProcessingMode;
  detectedDepartment: KMRLDepartment;
  assignedDepartment: KMRLDepartment;
  confidenceScore: number;
  aiAnalysis: AIAnalysis;
}

export interface DocumentResolutionInput {
  approvedSolution: string;
  comments?: string;
}

export interface KMRLNotification {
  id: string;
  documentId: string;
  title: string;
  message: string;
  department: string;
  timestamp: string;
  read: boolean;
  type: "status_change" | "solution_approved" | "new_upload";
}

type ApiDocument = Record<string, unknown>;

const asRecord = (value: unknown): Record<string, unknown> =>
  value && typeof value === "object" ? (value as Record<string, unknown>) : {};

const asString = (value: unknown, fallback = ""): string =>
  typeof value === "string" ? value : fallback;

const toDepartment = (value: unknown): KMRLDepartment => {
  const department = asString(value);
  return departments.includes(department as KMRLDepartment)
    ? (department as KMRLDepartment)
    : "Operations";
};

const toMode = (value: unknown): ProcessingMode =>
  asString(value).toUpperCase() === "MANUAL" ? "MANUAL" : "AUTO";

const toStatus = (value: unknown): KMRLDocumentStatus => {
  const status = asString(value).toLowerCase();
  if (["resolved", "processed", "completed"].includes(status)) return "Resolved";
  if (status === "processing") return "Processing";
  return "Pending";
};

const toConfidence = (value: unknown): number => {
  const confidence = typeof value === "number" ? value : Number(value);
  return Number.isFinite(confidence) ? confidence : 0.95;
};

/**
 * Keeps the presentation layer independent of MongoDB/Mongoose's `_id` naming
 * and tolerant of documents created before workflow metadata was introduced.
 */
export const mapApiDocument = (source: ApiDocument): KMRLDocument => {
  const uploadedBy = asRecord(source.uploadedBy ?? source.uploader);
  const aiSource = asRecord(source.aiAnalysis);
  const resolutionSource = asRecord(source.adminResolution);
  const confidenceScore = toConfidence(
    source.confidenceScore ?? aiSource.confidenceScore
  );
  const rawStatus = source.workflowStatus ?? source.status;
  const createdAt = asString(source.createdAt, new Date().toISOString());

  const aiAnalysis: AIAnalysis = {
    problemStatement: asString(aiSource.problemStatement) || undefined,
    suggestedSolution: asString(aiSource.suggestedSolution) || undefined,
    summary: asString(aiSource.summary ?? source.aiSummary) || undefined,
    keyPoints: Array.isArray(aiSource.keyPoints)
      ? aiSource.keyPoints.filter((point): point is string => typeof point === "string")
      : undefined,
    severity: ["Critical", "High", "Medium", "Low"].includes(asString(aiSource.severity))
      ? (asString(aiSource.severity) as AIAnalysis["severity"])
      : undefined,
    confidenceScore,
  };

  const approvedSolution = asString(resolutionSource.approvedSolution);

  return {
    id: asString(source.id ?? source._id),
    title: asString(source.title, "Untitled document"),
    originalFileName: asString(source.originalFileName, "document"),
    fileType: asString(source.fileType, "application/octet-stream"),
    fileSizeKb: Number(source.fileSizeKb) || 0,
    detectedDepartment: toDepartment(
      source.detectedDepartment ?? source.assignedDepartment
    ),
    assignedDepartment: toDepartment(
      source.assignedDepartment ?? source.detectedDepartment
    ),
    mode: toMode(source.mode),
    status: toStatus(rawStatus),
    confidenceScore,
    aiAnalysis,
    adminResolution: approvedSolution
      ? {
          approvedSolution,
          approvedBy: asString(resolutionSource.approvedBy, "KMRL Administrator"),
          approvedAt: asString(resolutionSource.approvedAt, createdAt),
          modeUsed: toMode(resolutionSource.modeUsed ?? source.mode),
          comments: asString(resolutionSource.comments) || undefined,
        }
      : undefined,
    uploader: {
      name: asString(uploadedBy.name, "KMRL Staff"),
      email: asString(uploadedBy.email),
      role: asString(uploadedBy.role, "employee"),
      department: asString(uploadedBy.department, "KMRL Operations"),
    },
    createdAt,
    updatedAt: asString(source.updatedAt, createdAt),
  };
};

export const listKMRLDocuments = async (search?: string): Promise<KMRLDocument[]> => {
  const { data } = await api.get("/documents", {
    params: search?.trim() ? { search: search.trim() } : undefined,
  });
  const documents = Array.isArray(data.data) ? data.data : [];
  return documents.map((document: ApiDocument) => mapApiDocument(document));
};

export const getKMRLDocumentById = async (id: string): Promise<KMRLDocument> => {
  const { data } = await api.get(`/documents/${id}`);
  return mapApiDocument(data.data);
};

export const uploadKMRLDocument = async (
  input: DocumentUploadInput
): Promise<KMRLDocument> => {
  const formData = new FormData();
  formData.append("file", input.file);
  formData.append("title", input.title);
  formData.append("tags", (input.tags || []).join(","));
  formData.append("mode", input.mode);
  formData.append("detectedDepartment", input.detectedDepartment);
  formData.append("assignedDepartment", input.assignedDepartment);
  formData.append("confidenceScore", String(input.confidenceScore));
  formData.append("aiAnalysis", JSON.stringify(input.aiAnalysis));

  const { data } = await api.post("/documents", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return mapApiDocument(data.data);
};

export const updateKMRLDocument = async (
  id: string,
  update: Partial<Pick<KMRLDocument, "mode" | "status" | "assignedDepartment">>
): Promise<KMRLDocument> => {
  const { data } = await api.patch(`/documents/${id}`, update);
  return mapApiDocument(data.data);
};

export const resolveKMRLDocument = async (
  id: string,
  resolution: DocumentResolutionInput
): Promise<KMRLDocument> => {
  const { data } = await api.post(`/documents/${id}/resolve`, resolution);
  return mapApiDocument(data.data);
};

export const deleteKMRLDocument = async (id: string): Promise<void> => {
  await api.delete(`/documents/${id}`);
};

export const getDepartmentStats = (documents: KMRLDocument[]) =>
  departments.map((name) => {
    const departmentDocuments = documents.filter(
      (document) => document.assignedDepartment === name
    );
    return {
      name,
      total: departmentDocuments.length,
      resolved: departmentDocuments.filter((document) => document.status === "Resolved")
        .length,
      pending: departmentDocuments.filter((document) => document.status === "Pending").length,
      processing: departmentDocuments.filter(
        (document) => document.status === "Processing"
      ).length,
    };
  });

export const getDocumentNotifications = (
  documents: KMRLDocument[],
  email?: string
): KMRLNotification[] =>
  documents
    .filter(
      (document) =>
        !email || document.uploader.email.toLowerCase() === email.toLowerCase()
    )
    .slice(0, 4)
    .map((document) => {
      const isResolved = document.status === "Resolved";
      return {
        id: `document-${document.id}-${document.updatedAt}`,
        documentId: document.id,
        title: isResolved ? "Solution Approved & Finalized" : "Document Status Updated",
        message: isResolved
          ? `Admin finalized the resolution for '${document.title}'.`
          : `'${document.title}' is currently ${document.status.toLowerCase()}.`,
        department: document.assignedDepartment,
        timestamp: new Date(document.updatedAt).toLocaleString("en-IN", {
          dateStyle: "medium",
          timeStyle: "short",
        }),
        read: false,
        type: isResolved ? "solution_approved" : "status_change",
      };
    });

// Compatibility aliases for future callers that use the generic naming.
export const getDocuments = listKMRLDocuments;
export const getDocumentById = getKMRLDocumentById;
