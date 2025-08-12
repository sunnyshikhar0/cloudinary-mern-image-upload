import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import dotenv from "dotenv";
import { v2 as cloudinary } from "cloudinary";
import uploadRoutes from "./routes/upload.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 8080;

// Cloudinary Configuration
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Database
mongoose
  .connect(process.env.MONGODB_URI, {
    dbName: process.env.DB_NAME || "cloudinary_app",
  })
  .then(() => console.log("MongoDB database connected successfully 🚀"))
  .catch((error) => console.error("❌ MongoDB error:", error));

// Health check endpoint
app.get("/", (_req, res) => {
  res.json({
    success: true,
    message: "Cloudinary MERN API is running!",
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV
  });
});

// Routes
app.use("/api/upload", uploadRoutes);

app.get("/api/health", (_req, res) => {
  res.json({
    success: true,
    message: "API is running!",
    timestamp: new Date().toISOString(),
  });
});

// Global Error handler
app.use((error, _req, res, _next) => {
  console.error("🚨 Error:", error);

  if (error.code === "LIMIT_FILE_SIZE") {
    return res.status(400).json({
      success: false,
      message: "File too large. Maximum size is 5MB.",
    });
  }

  res.status(500).json({
    success: false,
    message: "Something went wrong!",
  });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT} 🚀 `);
});
