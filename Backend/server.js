require("dotenv").config();
const path = require("path");
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");

// Import routes
const authRoutes = require("./routes/authRoutes");
const studentRoutes = require("./routes/studentRoutes");
const studentAuthRoutes = require("./routes/studentAuthRoutes");
const taskRoutes = require("./routes/taskRoutes");
const assignmentRoutes = require("./routes/assignmentRoutes");
const dashboardRoutes = require("./routes/dashboardRoutes");
const studentDashboardRoutes = require("./routes/studentDashboardRoutes");
const projectRoutes = require("./routes/projectRoutes");
const projectSubmissionRoutes = require("./routes/projectSubmissionRoutes");

// Import middleware and config
const connectDB = require("./config/db");
const loggingMiddleware = require("./middleware/loggingMiddleware");
const { rejectMongoInjection } = require("./middleware/validationMiddleware");

const app = express();

// Allowed origins for CORS — extend via FRONTEND_URL env var in production
const allowedOrigins = [
  "http://localhost:3000",
  "http://127.0.0.1:3000",
  process.env.FRONTEND_URL,
].filter(Boolean);

// Global Middlewares
app.use(cors({
  origin: (origin, callback) => {
    // Allow requests with no origin (curl, Postman, server-to-server)
    if (!origin) return callback(null, true);
    if (allowedOrigins.includes(origin)) return callback(null, true);
    return callback(new Error(`CORS: origin '${origin}' not allowed`));
  },
  credentials: true,
}));
app.use(express.json({ limit: "100kb", strict: true }));
app.use(helmet());
app.use(rejectMongoInjection);

// Apply HTTP request logging middleware
app.use(loggingMiddleware);

// Rate limiter: 200 requests per 15 minutes
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 200,
  message: "Too many requests, please try again later",
});
app.use(limiter);

// Serve uploaded files dynamically (local vs Render Persistent Disk)
const uploadFolder = process.env.RENDER 
  ? "/opt/render/project/src/uploads" 
  : path.join(__dirname, "uploads");

app.use("/uploads", express.static(uploadFolder));

// Server Root Endpoint
app.get("/", (req, res) => {
  res.send("Transportation Management System Backend Running");
});

// API Routes
app.use("/api/auth", authRoutes);
app.use("/api/students", studentRoutes);
app.use("/api/student-auth", studentAuthRoutes);
app.use("/api/tasks", taskRoutes);
app.use("/api/assignments", assignmentRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/student-dashboard", studentDashboardRoutes);

// CRITICAL: Mount projectSubmissionRoutes BEFORE projectRoutes.
// projectRoutes contains a catch-all "/:id" route that would shadow
// /api/projects/submissions/* URLs if mounted first.
app.use("/api/projects/submissions", projectSubmissionRoutes);
app.use("/api/projects", projectRoutes);

// Global Error Handler
app.use((err, req, res, next) => {
  console.error("Unhandled Server Error:", err.stack || err.message || err);
  const status = err.status || (err.name === "MulterError" ? 400 : 500);
  res.status(status).json({
    success: false,
    message: err.message || "Internal Server Error. Please contact support.",
  });
});

const PORT = process.env.PORT || 5000;

// Start server and connect to database
const startServer = async () => {
  try {
    await connectDB();
    app.listen(PORT, () => {
      console.log(`✅ Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("❌ Failed to start server:", error.message);
    process.exit(1);
  }
};

startServer();
