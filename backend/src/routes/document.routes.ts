import { Router } from "express";
import { protect } from "../middleware/auth.middleware";
import { authorize } from "../middleware/rbac.middleware";
import { upload } from "../middleware/upload.middleware";
import {
  uploadDocument,
  analyzeDocument,
  getDocuments,
  getDocumentById,
  deleteDocument,
} from "../controllers/document.controller";

const router = Router();

router.use(protect);

/**
 * @openapi
 * /api/documents:
 *   get:
 *     summary: List/search documents
 *     tags: [Documents]
 *   post:
 *     summary: Upload a new document
 *     tags: [Documents]
 */
router.get("/", getDocuments);
router.post(
  "/",
  authorize("staff", "employee", "admin"),
  upload.single("file"),
  uploadDocument
);

router.get("/:id", getDocumentById);
router.post(
  "/:id/analyze",
  authorize("staff", "employee", "admin"),
  analyzeDocument
);
router.delete("/:id", authorize("admin"), deleteDocument);

export default router;
