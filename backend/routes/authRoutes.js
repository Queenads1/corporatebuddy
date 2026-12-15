const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const db = require("../config/db");
const { ensureUsersSchema } = require("../config/schema");
const { verifyToken, JWT_SECRET } = require("../middleware/authMiddleware");

const router = express.Router();

// POST /api/auth/register (Public registration locked strictly to "client")
router.post("/register", async (req, res) => {
  try {
    const { fullName, email, phone, password } = req.body;
    if (!fullName || !email || !password) {
      return res.status(400).json({ message: "Full name, email, and password are required." });
    }

    const cleanEmail = email.trim().toLowerCase();
    const pwdCol = await ensureUsersSchema();

    const [existing] = await db.query(
      "SELECT id FROM users WHERE LOWER(TRIM(email)) = ?",
      [cleanEmail]
    );
    if (existing.length > 0) {
      return res.status(409).json({ message: "An account with this email already exists." });
    }

    const userRole = "client";
    const passwordHash = await bcrypt.hash(password, 10);

    const [result] = await db.query(
      `INSERT INTO users (full_name, email, phone, ${pwdCol}, role, is_active) VALUES (?, ?, ?, ?, ?, 1)`,
      [fullName.trim(), cleanEmail, (phone || "").trim(), passwordHash, userRole]
    );

    const token = jwt.sign(
      { id: result.insertId, email: cleanEmail, role: userRole, fullName: fullName.trim() },
      JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.status(201).json({
      token,
      user: {
        id: result.insertId,
        fullName: fullName.trim(),
        email: cleanEmail,
        phone: (phone || "").trim(),
        role: userRole,
        isActive: true,
        revoked: false
      }
    });
  } catch (err) {
    console.error("Register error:", err);
    res.status(500).json({ message: `Registration failed: ${err.message}` });
  }
});

// POST /api/auth/login (Clients, Consultants & Database-Verified Admins)
router.post("/login", async (req, res) => {
  try {
    const { email, password, role } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required." });
    }

    const cleanEmail = email.trim().toLowerCase();
    await ensureUsersSchema();

    const [rows] = await db.query(
      "SELECT * FROM users WHERE LOWER(TRIM(email)) = ?",
      [cleanEmail]
    );
    if (rows.length === 0) {
      return res.status(401).json({ message: "Invalid email or password." });
    }

    const user = rows[0];

    if (user.is_active === 0 || user.is_active === false) {
      return res.status(403).json({
        message: "Access Revoked: Your portal access has been revoked by the Administrator.",
        code: "ACCESS_REVOKED"
      });
    }

    if (role && user.role !== role) {
      return res.status(403).json({ message: `This account does not have ${role} access.` });
    }

    const storedHash = user.password || user.password_hash;
    if (!storedHash) {
      return res.status(401).json({ message: "Account password is not configured. Please contact Administrator." });
    }

    const isMatch = await bcrypt.compare(password, storedHash);
    if (!isMatch) {
      return res.status(401).json({ message: "Invalid email or password." });
    }

    const resolvedStaffRole =
      user.staff_role ||
      (user.role === "admin"
        ? "Super Admin"
        : user.role === "consultant"
        ? "Senior Corporate Consultant"
        : null);

    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role, fullName: user.full_name },
      JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.json({
      token,
      user: {
        id: user.id,
        fullName: user.full_name,
        email: user.email,
        phone: user.phone || "",
        role: user.role,
        staffRole: resolvedStaffRole,
        specialty: user.specialty || "",
        isActive: user.is_active !== 0,
        revoked: user.is_active === 0
      }
    });
  } catch (err) {
    console.error("Login error:", err);
    res.status(500).json({ message: `Login failed: ${err.message}` });
  }
});

// GET /api/auth/me (Verify session & live revocation status)
router.get("/me", verifyToken, async (req, res) => {
  try {
    await ensureUsersSchema();
    const [rows] = await db.query(
      "SELECT id, full_name, email, phone, role, staff_role, specialty, is_active FROM users WHERE id = ? LIMIT 1",
      [req.user.id]
    );
    if (rows.length === 0) {
      return res.status(404).json({ message: "User not found." });
    }
    const u = rows[0];
    res.json({
      id: u.id,
      fullName: u.full_name,
      email: u.email,
      phone: u.phone || "",
      role: u.role,
      staffRole:
        u.staff_role ||
        (u.role === "admin"
          ? "Super Admin"
          : u.role === "consultant"
          ? "Senior Corporate Consultant"
          : null),
      specialty: u.specialty || "",
      isActive: u.is_active !== 0,
      revoked: u.is_active === 0
    });
  } catch (err) {
    res.status(500).json({ message: "Failed to verify session.", error: err.message });
  }
});

module.exports = router;
