import express, { Application } from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import swaggerUi from "swagger-ui-express";
import { swaggerSpec } from "./docs/swagger";
import authRoutes from "./routes/auth.routes";
import documentRoutes from "./routes/document.routes";
import { notFound, errorHandler } from "./middleware/error.middleware";

const app: Application = express();

app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(morgan("dev"));

app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

app.get("/api/health", (req, res) => {
  res.status(200).json({ success: true, message: "KMRL Document Overload API is running" });
});

app.use("/api/auth", authRoutes);
app.use("/api/documents", documentRoutes);

app.use(notFound);
app.use(errorHandler);

export default app;
