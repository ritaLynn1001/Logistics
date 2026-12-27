
import express from "express";
import cors from "cors";
import { fileURLToPath } from "node:url";
import prisma from "./db/prismaClient.js";
import routes from "./routes/index.js";

const app = express();

app.use(cors());
app.use(express.json());
app.use("/uploads", express.static(fileURLToPath(new URL("../public/uploads/", import.meta.url))));

app.get("/health", (_req, res) => {
  return res.status(200).json({
    success: true,
    message: "Secure Logistics backend is running",
  });
});

app.get("/db-health", async (_req, res) => {
  try {
    await prisma.city.findMany();

    return res.status(200).json({
      success: true,
      message: "Database connected",
    });
  } catch {
    return res.status(500).json({
      success: false,
      message: "Database connection failed",
    });
  }
});

app.use("/api", routes);

export default app;
