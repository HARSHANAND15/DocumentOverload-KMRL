import fs from "fs";
import { Response } from "express";
import { AuditLog } from "../models/AuditLog.model";
import { DocumentModel, IAiAnalysis } from "../models/Document.model";
import { analyzeDocumentText } from "../services/groq.service";
import {
  AuthRequest,
  DocumentCategory,
  DocumentStatus,
  KMRLDepartment,
  ProcessingMode,
  Severity,
} from "../types";

const DEPARTMENTS: KMRLDepartment[] = [
  "Engineering",
  "Maintenance",
  "Operations",
  "HR",
  "Safety",
  "Signalling & Telecom",
];

const MODES: ProcessingMode[] = ["AUTO", "MANUAL"];
const STATUSES: DocumentStatus[] = ["Pending", "Processing", "Resolved"];
const SEVERITIES: Severity[] = ["Critical", "High", "Medium", "Low"];

const asString = (value: unknown): string =>
  typeof value === "string" ? value.trim() : "";

const isDepartment = (value: unknown): value is KMRLDepartment =>
  DEPARTMENTS.includes(value as KMRLDepartment);

const isMode = (value: unknown): value is ProcessingMode =>
  MODES.includes(value as ProcessingMode);

const isStatus = (value: unknown): value is DocumentStatus =>
  STATUSES.includes(value as DocumentStatus);

const toWorkflowStatus = (value: unknown): DocumentStatus => {
  const status = asString(value).toLowerCase();
  if (["resolved", "processed", "completed"].includes(status)) return "Resolved";
  if (status === "processing") return "Processing";
  return "Pending";
};

const departmentCategory = (department: KMRLDepartment): DocumentCategory => {
  const mappings: Record<KMRLDepartment, DocumentCategory> = {
    Engineering: "engineering",
    Maintenance: "maintenance",
    Operations: "operations",
    HR: "hr",
    Safety: "safety",
    "Signalling & Telecom": "compliance",
  };
  return mappings[department];
};

const parseTags = (value: unknown): string[] => {
  if (Array.isArray(value)) {
    return value.filter((tag): tag is string => typeof tag === "string").map((tag) => tag.trim());
  }

  return asString(value)
    .split(",")
    .map((tag) => tag.trim())
    .filter(Boolean);
};

const parseAiAnalysis = (value: unknown, confidenceScore?: number): IAiAnalysis => {
  let source: Record<string, unknown> = {};

  if (typeof value === "string" && value.trim()) {
    try {
      const parsed = JSON.parse(value);
      if (parsed && typeof parsed === "object") source = parsed as Record<string, unknown>;
    } catch {
      // Metadata is optional. A malformed client payload should not prevent a
      // valid file from being persisted.
    }
  } else if (value && typeof value === "object") {
    source = value as Record<string, unknown>;
  }

  const keyPoints = Array.isArray(source.keyPoints)
    ? source.keyPoints
        .filter((point): point is string => typeof point === "string")
        .map((point) => point.trim())
        .filter(Boolean)
    : [];
  const rawSeverity = asString(source.severity);
  const rawConfidence = Number(source.confidenceScore);

  return {
    problemStatement: asString(source.problemStatement) || undefined,
    suggestedSolution: asString(source.suggestedSolution) || undefined,
    summary: asString(source.summary) || undefined,
    keyPoints,
    severity: SEVERITIES.includes(rawSeverity as Severity)
      ? (rawSeverity as Severity)
      : undefined,
    confidenceScore: Number.isFinite(rawConfidence)
      ? Math.max(0, Math.min(1, rawConfidence))
      : confidenceScore,
  };
};

const documentPopulation = "name email role department";

const writeAuditLog = async (
  req: AuthRequest,
  action: string,
  documentId: unknown,
  details: string
) => {
  if (!req.user) return;

  await AuditLog.create({
    action,
    performedBy: req.user.id,
    performerModel: req.user.role === "admin" ? "Admin" : "Employee",
    targetDocument: documentId,
    details,
  });
};

const canAccessDocument = (req: AuthRequest, uploadedBy: unknown): boolean =>
  req.user?.role === "admin" || String(uploadedBy) === req.user?.id;

// @desc    Upload a document with its client-side AI workflow metadata
// @route   POST /api/documents
// @access  Private (staff, employee, admin)
export const uploadDocument = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: "No file uploaded" });
    }

    const requestedDepartment = req.body.assignedDepartment || req.body.detectedDepartment;
    const department = isDepartment(requestedDepartment) ? requestedDepartment : "Operations";
    const detectedDepartment = isDepartment(req.body.detectedDepartment)
      ? req.body.detectedDepartment
      : department;
    const mode: ProcessingMode = isMode(req.body.mode) ? req.body.mode : "AUTO";
    const submittedConfidence = Number(req.body.confidenceScore);
    const confidenceScore = Number.isFinite(submittedConfidence)
      ? Math.max(0, Math.min(1, submittedConfidence))
      : undefined;
    const aiAnalysis = parseAiAnalysis(req.body.aiAnalysis, confidenceScore);

    const document = await DocumentModel.create({
      title: asString(req.body.title) || req.file.originalname,
      originalFileName: req.file.originalname,
      filePath: req.file.path,
      fileType: req.file.mimetype,
      fileSizeKb: Math.max(1, Math.round(req.file.size / 1024)),
      category: departmentCategory(department),
      aiSummary: aiAnalysis.summary,
      status: "Pending",
      detectedDepartment,
      assignedDepartment: department,
      mode,
      confidenceScore,
      aiAnalysis,
      uploadedBy: req.user!.id,
      uploaderModel: req.user!.role === "admin" ? "Admin" : "Employee",
      tags: parseTags(req.body.tags),
    });

    await writeAuditLog(
      req,
      "DOCUMENT_UPLOADED",
      document._id,
      `Uploaded ${document.originalFileName}`
    );

    await document.populate("uploadedBy", documentPopulation);
    return res.status(201).json({ success: true, data: document });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Upload failed" });
  }
};

// @desc    Trigger server-side AI classification/summarization for a document
// @route   POST /api/documents/:id/analyze
// @access  Private (staff, employee, admin)
export const analyzeDocument = async (req: AuthRequest, res: Response) => {
  try {
    const document = await DocumentModel.findById(req.params.id);
    if (!document) {
      return res.status(404).json({ success: false, message: "Document not found" });
    }

    if (!canAccessDocument(req, document.uploadedBy)) {
      return res.status(404).json({ success: false, message: "Document not found" });
    }

    const result = await analyzeDocumentText(asString(req.body.extractedText));
    document.aiSummary = result.summary;
    document.category = result.category;
    document.tags = [...new Set([...document.tags, ...result.tags])];
    document.aiAnalysis = {
      ...document.aiAnalysis,
      summary: result.summary,
      keyPoints: document.aiAnalysis.keyPoints || [],
      confidenceScore: document.aiAnalysis.confidenceScore ?? document.confidenceScore,
    };
    document.status = "Pending";
    await document.save();

    await writeAuditLog(req, "DOCUMENT_ANALYZED", document._id, `Analyzed ${document.originalFileName}`);
    await document.populate("uploadedBy", documentPopulation);
    return res.status(200).json({ success: true, data: document });
  } catch (error) {
    return res.status(500).json({ success: false, message: "AI analysis failed" });
  }
};

// @desc    List/search documents
// @route   GET /api/documents?search=&category=
// @access  Private
export const getDocuments = async (req: AuthRequest, res: Response) => {
  try {
    const { search, category } = req.query;
    const filter: Record<string, unknown> = {};

    if (typeof search === "string" && search.trim()) {
      filter.$text = { $search: search.trim() };
    }
    if (typeof category === "string" && category.trim()) {
      filter.category = category.trim();
    }
    if (req.user?.role !== "admin") {
      filter.uploadedBy = req.user?.id;
    }

    const documents = await DocumentModel.find(filter)
      .populate("uploadedBy", documentPopulation)
      .sort({ createdAt: -1 });

    return res.status(200).json({ success: true, count: documents.length, data: documents });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Failed to fetch documents" });
  }
};

// @desc    Get a single document
// @route   GET /api/documents/:id
// @access  Private
export const getDocumentById = async (req: AuthRequest, res: Response) => {
  try {
    const filter: Record<string, unknown> = { _id: req.params.id };
    if (req.user?.role !== "admin") {
      filter.uploadedBy = req.user?.id;
    }

    const document = await DocumentModel.findOne(filter).populate(
      "uploadedBy",
      documentPopulation
    );
    if (!document) {
      return res.status(404).json({ success: false, message: "Document not found" });
    }
    return res.status(200).json({ success: true, data: document });
  } catch (error) {
    return res.status(400).json({ success: false, message: "Invalid document id" });
  }
};

// @desc    Update workflow controls for a document
// @route   PATCH /api/documents/:id
// @access  Private (admin)
export const updateDocument = async (req: AuthRequest, res: Response) => {
  try {
    const document = await DocumentModel.findById(req.params.id);
    if (!document) {
      return res.status(404).json({ success: false, message: "Document not found" });
    }

    const { mode, status, assignedDepartment } = req.body as Record<string, unknown>;
    if (mode !== undefined && !isMode(mode)) {
      return res.status(400).json({ success: false, message: "Invalid processing mode" });
    }
    if (status !== undefined && !isStatus(status)) {
      return res.status(400).json({ success: false, message: "Invalid workflow status" });
    }
    if (assignedDepartment !== undefined && !isDepartment(assignedDepartment)) {
      return res.status(400).json({ success: false, message: "Invalid assigned department" });
    }

    if (mode !== undefined) document.mode = mode;
    document.status = status !== undefined ? status : toWorkflowStatus(document.status);
    if (assignedDepartment !== undefined) {
      document.assignedDepartment = assignedDepartment;
      document.category = departmentCategory(assignedDepartment);
    }
    await document.save();

    await writeAuditLog(req, "DOCUMENT_WORKFLOW_UPDATED", document._id, `Updated ${document.originalFileName}`);
    await document.populate("uploadedBy", documentPopulation);
    return res.status(200).json({ success: true, data: document });
  } catch (error) {
    return res.status(400).json({ success: false, message: "Unable to update document workflow" });
  }
};

// @desc    Resolve a document and dispatch the approved solution
// @route   POST /api/documents/:id/resolve
// @access  Private (admin)
export const resolveDocument = async (req: AuthRequest, res: Response) => {
  try {
    const approvedSolution = asString(req.body.approvedSolution);
    if (!approvedSolution) {
      return res.status(400).json({ success: false, message: "An approved solution is required" });
    }

    const document = await DocumentModel.findById(req.params.id);
    if (!document) {
      return res.status(404).json({ success: false, message: "Document not found" });
    }

    document.status = "Resolved";
    document.adminResolution = {
      approvedSolution,
      approvedBy: req.user?.email || "KMRL Administrator",
      approvedAt: new Date(),
      modeUsed: document.mode,
      comments: asString(req.body.comments) || undefined,
    };
    await document.save();

    await writeAuditLog(req, "DOCUMENT_RESOLVED", document._id, `Resolved ${document.originalFileName}`);
    await document.populate("uploadedBy", documentPopulation);
    return res.status(200).json({ success: true, data: document });
  } catch (error) {
    return res.status(400).json({ success: false, message: "Unable to resolve document" });
  }
};

// @desc    Delete a document and its uploaded file
// @route   DELETE /api/documents/:id
// @access  Private (admin)
export const deleteDocument = async (req: AuthRequest, res: Response) => {
  try {
    const document = await DocumentModel.findById(req.params.id);
    if (!document) {
      return res.status(404).json({ success: false, message: "Document not found" });
    }

    if (fs.existsSync(document.filePath)) {
      fs.unlinkSync(document.filePath);
    }
    await document.deleteOne();
    await writeAuditLog(req, "DOCUMENT_DELETED", document._id, `Deleted ${document.originalFileName}`);
    return res.status(200).json({ success: true, message: "Document deleted" });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Delete failed" });
  }
};
