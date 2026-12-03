const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const db = require("../config/db");

const router = express.Router();

// Strong password check (min 8 chars, upper, lower, number, symbol)
function isStrongPassword(pwd) {
  return (
    pwd &&
    pwd.length >= 8 &&
    /[A-Z]/.test(pwd) &&
    /[a-z]/.test(pwd) &&
    /[0-9]/.test(pwd) &&
    /[!@#$%^&*(),.?":{}|<>_\-+=\\[\]/~`]/.test(pwd)
  );
}

// POST /api/auth/register
router.post("/register", async (req, res) => {
  try {
    const { fullName, email, phone, password, role } = req.body;

    if (!fullName || !email || !password) {
      return res.status(400).json({ message: "Full name, email, and password are required." });
    }

    if (!isStrongPassword(password)) {
      return res.status(400).json({
        message:
          "Password must be at least 8 characters and include 1 uppercase letter, 1 lowercase letter, 1 number, and 1 special symbol."
      });
    }

    const [existing] = await db.query("SELECT id FROM users WHERE email = ?", [email.toLowerCase()]);
    if (existing.length > 0) {
      return res.status(409).json({ message: "An account with this email already exists." });
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);
    const assignedRole = role === "consultant" || role === "admin" ? role : "client";

    const [result] = await db.query(
      "INSERT INTO users (full_name, email, phone, password_hash, role) VALUES (?, ?, ?, ?, ?)",
      [fullName, email.toLowerCase(), phone || null, passwordHash, assignedRole]
    );

    const newUserId = result.insertId;

    // Seed starter compliance records for every new client so their dashboard shows Green/Yellow/Grey right away
    if (assignedRole === "client") {
      await db.query(
        `INSERT INTO compliance_records (client_id, business_name, obligation, due_date, status, verification_state, note)
         VALUES 
         (?, ?, 'CAC Annual Returns Filing', '30 June 2026', 'Yellow - Review due', 'Client-Declared (Unverified)', 'Upload latest CAC status report for QCS verification.'),
         (?, ?, 'FIRS TIN & VAT Registration', 'Monthly (21st)', 'Green - Current', 'Verified by QCS', 'Active TIN verified on file.'),
         (?, ?, 'EFCC SCUML Compliance Check', 'Pending Verification', 'Grey - Unverified', 'Client-Declared (Unverified)', 'Awaiting document upload to confirm DNFBP requirement.')`,
        [newUserId, `${fullName}'s Enterprise`, newUserId, `${fullName}'s Enterprise`, newUserId, `${fullName}'s Enterprise`]
      );
    }

    const token = jwt.sign(
      { id: newUserId, email: email.toLowerCase(), fullName, role: assignedRole },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.status(201).json({
      message: "Account created successfully!",
      token,
      user: { id: newUserId, fullName, email: email.toLowerCase(), role: assignedRole }
    });
  } catch (error) {
    res.status(500).json({ message: "Server error during registration.", error: error.message });
  }
});

// POST /api/auth/login
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required." });
    }

    const [rows] = await db.query("SELECT * FROM users WHERE email = ?", [email.toLowerCase()]);
    if (rows.length === 0) {
      return res.status(401).json({ message: "Invalid email or password." });
    }

    const user = rows[0];
    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
      return res.status(401).json({ message: "Invalid email or password." });
    }

    const token = jwt.sign(
      { id: user.id, email: user.email, fullName: user.full_name, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.json({
      message: "Login successful!",
      token,
      user: { id: user.id, fullName: user.full_name, email: user.email, role: user.role }
    });
  } catch (error) {
    res.status(500).json({ message: "Server error during login.", error: error.message });
  }
});

module.exports = router;