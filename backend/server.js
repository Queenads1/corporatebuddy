const express = require("express");
const cors = require("cors");
require("dotenv").config();
const db = require("./config/db");

const authRoutes = require("./routes/authRoutes");
const portalRoutes = require("./routes/portalRoutes");

const app = express();
app.use(cors());
app.use(express.json());

// Health Check
app.get("/api/health", async (req, res) => {
  try {
    const [rows] = await db.query("SELECT 1 + 1 AS solution");
    res.json({
      status: "OK",
      message: "Corporate Buddy API & MySQL Database are connected!",
      dbCheck: rows[0].solution
    });
  } catch (error) {
    res.status(500).json({
      status: "ERROR",
      message: "Database connection failed",
      error: error.message
    });
  }
});

// API Routes
app.use("/api/auth", authRoutes);
app.use("/api", portalRoutes);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Corporate Buddy Backend running on http://localhost:${PORT}`);
});