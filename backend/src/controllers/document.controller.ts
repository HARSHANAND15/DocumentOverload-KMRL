import { Response } from "express";
import fs from "fs";
import { DocumentModel } from "../models/Document.model";
import { AuditLog } from "../models/AuditLog.model";
import { analyzeDocumentText } from "../services/groq.service";
import { AuthRequest } from "../types";

// @desc    Upload a new document
// @route   POST /api/documents
// @access  Private (staff, admin)
export const uploadDocument = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: "No file uploaded" });
    }

    const { title, tags } = req.body;

    const uploaderModel = req.user!.role === "admin" ? "Admin" : "Employee";

    const doc = await DocumentModel.create({
      title: title || req.file.originalname,
      originalFileName: req.file.originalname,
      filePath: req.file.path,
      fileType: req.file.mimetype,
      fileSizeKb: Math.round(req.file.size / 1024),
      uploadedBy: req.user!.id,
      uploaderModel,
      tags: tags ? tags.split(",").map((t: string) => t.trim()) : [],
    });

    await AuditLog.create({
      action: "DOCUMENT_UPLOADED",
      performedBy: req.user!.id,
      performerModel: uploaderModel,
      targetDocument: doc._id,
      details: `Uploaded ${doc.originalFileName}`,
    });

    res.status(201).json({ success: true, data: doc });
  } catch (error) {
    res.status(500).json({ success: false, message: "Upload failed", error });
  }
};

// @desc    Trigger AI summarization/classification for a document
// @route   POST /api/documents/:id/analyze
// @access  Private (staff, admin)
export const analyzeDocument = async (req: AuthRequest, res: Response) => {
  try {
    const doc = await DocumentModel.findById(req.params.id);
    if (!doc) {
      return res.status(404).json({ success: false, message: "Document not found" });
    }

    // NOTE: plug in actual text extraction (pdf-parse / mammoth) here based on fileType
    const extractedText = req.body.extractedText || "";

    const result = await analyzeDocumentText(extractedText);

    doc.aiSummary = result.summary;
    doc.category = result.category;
    doc.tags = [...new Set([...doc.tags, ...result.tags])];
    doc.status = "processed";
    await doc.save();

    res.status(200).json({ success: true, data: doc });
  } catch (error) {
    res.status(500).json({ success: false, message: "AI analysis failed", error });
  }
};

// @desc    Get all documents (with search + category filter)
// @route   GET /api/documents?search=&category=
// @access  Private
export const getDocuments = async (req: AuthRequest, res: Response) => {
  try {
    const { search, category } = req.query;
    const filter: Record<string, unknown> = {};

    if (search) filter.$text = { $search: search as string };
    if (category) filter.category = category;

    const docs = await DocumentModel.find(filter)
      .populate("uploadedBy", "name email role")
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, count: docs.length, data: docs });
  } catch (error) {
    res.status(500).json({ success: false, message: "Failed to fetch documents", error });
  }
};

// @desc    Get single document by id
// @route   GET /api/documents/:id
// @access  Private
export const getDocumentById = async (req: AuthRequest, res: Response) => {
  try {
    const doc = await DocumentModel.findById(req.params.id).populate(
      "uploadedBy",
      "name email role"
    );
    if (!doc) {
      return res.status(404).json({ success: false, message: "Document not found" });
    }
    res.status(200).json({ success: true, data: doc });
  } catch (error) {
    res.status(500).json({ success: false, message: "Failed to fetch document", error });
  }
};

// @desc    Delete a document
// @route   DELETE /api/documents/:id
// @access  Private (admin only)
export const deleteDocument = async (req: AuthRequest, res: Response) => {
  try {
    const doc = await DocumentModel.findById(req.params.id);
    if (!doc) {
      return res.status(404).json({ success: false, message: "Document not found" });
    }

    if (fs.existsSync(doc.filePath)) {
      fs.unlinkSync(doc.filePath);
    }
    await doc.deleteOne();

    await AuditLog.create({
      action: "DOCUMENT_DELETED",
      performedBy: req.user!.id,
      performerModel: req.user!.role === "admin" ? "Admin" : "Employee",
      details: `Deleted ${doc.originalFileName}`,
    });

    res.status(200).json({ success: true, message: "Document deleted" });
  } catch (error) {
    res.status(500).json({ success: false, message: "Delete failed", error });
  }
};
