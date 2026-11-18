import app from "./app";
import { connectDB } from "./config/db";
import { env } from "./config/env";
import { seedDefaultUsers } from "./controllers/auth.controller";

const startServer = async () => {
  await connectDB();
  await seedDefaultUsers();

  app.listen(env.port, () => {
    console.log(`🚀 Server running in ${env.nodeEnv} mode on port ${env.port}`);
    console.log(`📄 Swagger docs available at http://localhost:${env.port}/api-docs`);
  });
};

startServer();
