import dotenv from "dotenv";

dotenv.config();

export const env = {
  port: process.env.PORT || 5000,
  nodeEnv: process.env.NODE_ENV || "development",
  mongoUri: process.env.MONGO_URI || "mongodb://localhost:27017/kmrl_document_overload",
  jwtSecret: process.env.JWT_SECRET || "dev_secret_change_me",
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || "7d",
  adminSecret: process.env.ADMIN_SECRET || "KMRL_ADMIN_2026",
  superadminEmail: process.env.SUPERADMIN_EMAIL || "",
  superadminPassword: process.env.SUPERADMIN_PASSWORD || "",
  groqApiKey: process.env.GROQ_API_KEY || "",
  groqModel: process.env.GROQ_MODEL || "llama-3.1-8b-instant",
  maxFileSizeMb: Number(process.env.MAX_FILE_SIZE_MB) || 10,
  uploadDir: process.env.UPLOAD_DIR || "uploads",
};
