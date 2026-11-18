import { Router } from "express";
import { protect } from "../middleware/auth.middleware";
import { authorize } from "../middleware/rbac.middleware";
import { upload } from "../middleware/upload.middleware";
import {
  uploadDocument,
  analyzeDocument,
  getDocuments,
  getDocumentById,
  updateDocument,
  resolveDocument,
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
router.patch("/:id", authorize("admin"), updateDocument);
router.post(
  "/:id/analyze",
  authorize("staff", "employee", "admin"),
  analyzeDocument
);
router.post("/:id/resolve", authorize("admin"), resolveDocument);
router.delete("/:id", authorize("admin"), deleteDocument);

export default router;
