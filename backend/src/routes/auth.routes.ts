import { Router } from "express";
import {
  adminLogin,
  adminRegister,
  employeeLogin,
  employeeRegister,
  loginUser,
  registerUser,
  getMe,
} from "../controllers/auth.controller";
import { protect } from "../middleware/auth.middleware";

const router = Router();

/**
 * @openapi
 * /api/auth/admin/login:
 *   post:
 *     summary: Sign in for Administrators (Requires admin email e.g. name@admin.kmrl.co.in)
 *     tags: [Auth]
 */
router.post("/admin/login", adminLogin);

/**
 * @openapi
 * /api/auth/admin/register:
 *   post:
 *     summary: Register an Administrator account with admin authorization key
 *     tags: [Auth]
 */
router.post("/admin/register", adminRegister);

/**
 * @openapi
 * /api/auth/employee/login:
 *   post:
 *     summary: Sign in for Employees/Staff (Requires KMRL employee email e.g. name@kmrl.co.in)
 *     tags: [Auth]
 */
router.post("/employee/login", employeeLogin);

/**
 * @openapi
 * /api/auth/employee/register:
 *   post:
 *     summary: Register an Employee account with department and staff details
 *     tags: [Auth]
 */
router.post("/employee/register", employeeRegister);

/**
 * @openapi
 * /api/auth/login:
 *   post:
 *     summary: Unified login route with automatic portal & role detection
 *     tags: [Auth]
 */
router.post("/login", loginUser);

/**
 * @openapi
 * /api/auth/register:
 *   post:
 *     summary: Unified registration route
 *     tags: [Auth]
 */
router.post("/register", registerUser);

/**
 * @openapi
 * /api/auth/me:
 *   get:
 *     summary: Get current authenticated user profile
 *     tags: [Auth]
 *     security:
 *       - bearerAuth: []
 */
router.get("/me", protect, getMe);

export default router;
