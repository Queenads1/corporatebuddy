const jwt = require("jsonwebtoken");
const db = require("../config/db");
const { ensureUsersSchema } = require("../config/schema");

const JWT_SECRET = process.env.JWT_SECRET || "qcs_super_secret_jwt_key_2026";

async function verifyToken(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Access denied. No token provided." });
  }

  const token = authHeader.split(" ")[1];
  try {
    const decoded = jwt.verify(token, JWT_SECRET);

    // Enforce live access revocation for database-backed users
    if (decoded && decoded.id && !Number.isNaN(Number(decoded.id))) {
      try {
        await ensureUsersSchema();
        const [rows] = await db.query("SELECT is_active, role, staff_role, full_name, email FROM users WHERE id = ? LIMIT 1", [
          Number(decoded.id)
        ]);
        if (rows.length === 0) {
          return res.status(401).json({ message: "Account no longer exists." });
        }
        if (rows[0].is_active === 0 || rows[0].is_active === false) {
          return res.status(403).json({
            message: "Access Revoked: Your portal access has been revoked by the Administrator.",
            code: "ACCESS_REVOKED"
          });
        }
        req.user = {
          ...decoded,
          role: rows[0].role,
          staffRole: rows[0].staff_role,
          fullName: rows[0].full_name,
          email: rows[0].email
        };
      } catch {
        req.user = decoded;
      }
    } else {
      req.user = decoded;
    }

    next();
  } catch {
    return res.status(401).json({ message: "Invalid or expired token." });
  }
}

function authorizeRoles(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ message: "Forbidden: Insufficient permissions." });
    }
    next();
  };
}

module.exports = { verifyToken, authorizeRoles, JWT_SECRET };
