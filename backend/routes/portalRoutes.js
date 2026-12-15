const express = require("express");
const bcrypt = require("bcryptjs");
const db = require("../config/db");
const { ensureUsersSchema, ensureDocumentsSchema } = require("../config/schema");
const { verifyToken, authorizeRoles } = require("../middleware/authMiddleware");
const { sendAlertEmail } = require("../config/mailer");

const router = express.Router();

// Ensure consultations & provider_blocked_slots tables/columns exist safely
async function ensureBookingSchema() {
  await db.query(`
    CREATE TABLE IF NOT EXISTS provider_blocked_slots (
      id INT AUTO_INCREMENT PRIMARY KEY,
      advisor_name VARCHAR(150) DEFAULT 'All Advisors',
      slot_date VARCHAR(50) NOT NULL,
      slot_time VARCHAR(80) NOT NULL,
      reason VARCHAR(255) DEFAULT 'Unavailable',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);

  try {
    const [cols] = await db.query("SHOW COLUMNS FROM consultations");
    const colNames = cols.map((c) => c.Field);
    if (!colNames.includes("status")) {
      await db.query("ALTER TABLE consultations ADD COLUMN status VARCHAR(50) DEFAULT 'Confirmed'");
    }
    if (!colNames.includes("advisor_name")) {
      await db.query("ALTER TABLE consultations ADD COLUMN advisor_name VARCHAR(150) DEFAULT 'Queen Corporate Advisor'");
    }
  } catch {
    // Table will be handled by existing schema
  }
}

// POST /api/inquiries (Public Contact Us & Support Forms + Live Gmail Alert)
router.post("/inquiries", async (req, res) => {
  try {
    const { fullName, email, subject, message, inquiryType } = req.body;
    if (!email || !subject || !message) {
      return res.status(400).json({ message: "Email, subject, and message are required." });
    }

    await db.query(
      "INSERT INTO inquiries (full_name, email, subject, message, inquiry_type) VALUES (?, ?, ?, ?, ?)",
      [fullName || "Website Visitor", email, subject, message, inquiryType || "contact"]
    );

    await sendAlertEmail({
      subject: `[Corporate Buddy ${(inquiryType || "contact").toUpperCase()}] ${subject}`,
      html: `
        <div style="font-family: Arial, sans-serif; padding: 16px; border: 1px solid #e2e8f0; border-radius: 8px;">
          <h2 style="color: #0a2540;">New Corporate Buddy ${(inquiryType || "Contact").toUpperCase()} Message</h2>
          <p><strong>From:</strong> ${fullName || "Website Visitor"} (${email})</p>
          <p><strong>Subject:</strong> ${subject}</p>
          <p><strong>Message:</strong></p>
          <blockquote style="background: #f8fafc; padding: 12px; border-left: 4px solid #f97316;">${message}</blockquote>
        </div>
      `
    });

    res.status(201).json({ message: "Your message has been saved and routed to Queen Corporate Services!" });
  } catch (error) {
    res.status(500).json({ message: "Failed to submit inquiry.", error: error.message });
  }
});

// GET /api/inquiries (Admin & Consultant view all incoming inquiries)
router.get("/inquiries", verifyToken, authorizeRoles("consultant", "admin"), async (req, res) => {
  try {
    const [rows] = await db.query("SELECT * FROM inquiries ORDER BY created_at DESC");
    res.json(rows);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch inquiries.", error: error.message });
  }
});

// ============================================================================
// PROVIDER AVAILABILITY & BLOCKED SLOTS MANAGEMENT
// ============================================================================

// GET /api/availability?date=YYYY-MM-DD (Public check of booked & blocked slots)
router.get("/availability", async (req, res) => {
  try {
    await ensureBookingSchema();
    const { date } = req.query;

    const bookedQuery = date
      ? "SELECT slot_date, slot_time, advisor_name FROM consultations WHERE slot_date = ? AND COALESCE(status, 'Confirmed') != 'Cancelled'"
      : "SELECT slot_date, slot_time, advisor_name FROM consultations WHERE COALESCE(status, 'Confirmed') != 'Cancelled'";
    const blockedQuery = date
      ? "SELECT * FROM provider_blocked_slots WHERE slot_date = ? ORDER BY slot_date ASC, slot_time ASC"
      : "SELECT * FROM provider_blocked_slots ORDER BY slot_date ASC, slot_time ASC";

    const [bookedRows] = date ? await db.query(bookedQuery, [date]) : await db.query(bookedQuery);
    const [blockedRows] = date ? await db.query(blockedQuery, [date]) : await db.query(blockedQuery);

    res.json({
      bookedSlots: bookedRows,
      blockedSlots: blockedRows
    });
  } catch (error) {
    res.status(500).json({ message: "Failed to load availability slots.", error: error.message });
  }
});

// POST /api/availability/block (Consultant/Provider or Admin blocks an unavailable date/time slot)
router.post("/availability/block", verifyToken, authorizeRoles("consultant", "admin"), async (req, res) => {
  try {
    await ensureBookingSchema();
    const { advisorName, slotDate, slotTime, reason } = req.body;
    if (!slotDate || !slotTime) {
      return res.status(400).json({ message: "Date and time slot are required." });
    }

    const [result] = await db.query(
      "INSERT INTO provider_blocked_slots (advisor_name, slot_date, slot_time, reason) VALUES (?, ?, ?, ?)",
      [advisorName || req.user.fullName || "All Advisors", slotDate, slotTime, reason || "Provider Unavailable"]
    );

    res.status(201).json({
      id: result.insertId,
      advisor_name: advisorName || req.user.fullName || "All Advisors",
      slot_date: slotDate,
      slot_time: slotTime,
      reason: reason || "Provider Unavailable",
      message: "Time slot marked unavailable."
    });
  } catch (error) {
    res.status(500).json({ message: "Failed to block time slot.", error: error.message });
  }
});

// DELETE /api/availability/block/:id (Re-open a previously blocked slot)
router.delete("/availability/block/:id", verifyToken, authorizeRoles("consultant", "admin"), async (req, res) => {
  try {
    await ensureBookingSchema();
    await db.query("DELETE FROM provider_blocked_slots WHERE id = ?", [req.params.id]);
    res.json({ message: "Time slot re-opened for bookings." });
  } catch (error) {
    res.status(500).json({ message: "Failed to re-open slot.", error: error.message });
  }
});

// ============================================================================
// CONSULTATION APPOINTMENTS & CONFLICT PREVENTION
// ============================================================================

// POST /api/consultations (Book a Consultation with Double-Booking Conflict Prevention)
router.post("/consultations", async (req, res) => {
  try {
    await ensureBookingSchema();
    const {
      clientId,
      clientName,
      clientEmail,
      clientPhone,
      businessName,
      businessType,
      category,
      advisorName,
      meetingFormat,
      slotDate,
      slotTime,
      fee,
      notes
    } = req.body;

    if (!clientName || !clientEmail || !clientPhone || !category || !slotDate || !slotTime) {
      return res.status(400).json({ message: "Please complete all required booking fields." });
    }

    const selectedAdvisor = advisorName || "Queen Corporate Advisor";

    // 1. Check if Provider blocked this date/time slot
    const [blocked] = await db.query(
      `SELECT id, reason FROM provider_blocked_slots
       WHERE slot_date = ? AND (slot_time = ? OR slot_time = 'Full Day')
       AND (advisor_name = 'All Advisors' OR advisor_name = ?)
       LIMIT 1`,
      [slotDate, slotTime, selectedAdvisor]
    );
    if (blocked.length > 0) {
      return res.status(409).json({
        message: `Unavailable Slot: ${selectedAdvisor} is unavailable on ${slotDate} (${slotTime}). Reason: ${blocked[0].reason}. Please pick another window.`
      });
    }

    // 2. Strict Double-Booking Conflict Prevention (409 Conflict)
    const [conflicts] = await db.query(
      `SELECT id, booking_reference FROM consultations
       WHERE slot_date = ? AND slot_time = ?
       AND COALESCE(status, 'Confirmed') != 'Cancelled'
       LIMIT 1`,
      [slotDate, slotTime]
    );
    if (conflicts.length > 0) {
      return res.status(409).json({
        message: `Double-Booking Prevented: The ${slotTime} window on ${slotDate} is already reserved (${conflicts[0].booking_reference}). Please select another time slot.`
      });
    }

    const bookingReference = "QCS-" + Math.floor(100000 + Math.random() * 900000);

    await db.query(
      `INSERT INTO consultations 
      (booking_reference, client_id, client_name, client_email, client_phone, business_name, business_type, category, advisor_name, meeting_format, slot_date, slot_time, fee, notes, status)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Confirmed')`,
      [
        bookingReference,
        clientId || null,
        clientName,
        clientEmail,
        clientPhone,
        businessName || "",
        businessType || "",
        category,
        selectedAdvisor,
        meetingFormat || "Google Meet (Video)",
        slotDate,
        slotTime,
        fee || 0,
        notes || ""
      ]
    );

    await sendAlertEmail({
      subject: `[New Consultation ${bookingReference}] ${clientName} — ${category}`,
      html: `
        <div style="font-family: Arial, sans-serif; padding: 16px; border: 1px solid #e2e8f0; border-radius: 8px;">
          <h2 style="color: #0a2540;">New Consultation Booked (${bookingReference})</h2>
          <p><strong>Client:</strong> ${clientName} (${clientEmail} | ${clientPhone})</p>
          <p><strong>Advisor:</strong> ${selectedAdvisor}</p>
          <p><strong>Entity:</strong> ${businessName || "Not provided"} (${businessType || "N/A"})</p>
          <p><strong>Topic:</strong> ${category}</p>
          <p><strong>Schedule:</strong> ${slotDate} at ${slotTime} (${meetingFormat})</p>
          <p><strong>Fee:</strong> ₦${Number(fee || 0).toLocaleString()}</p>
          <p><strong>Notes:</strong> ${notes}</p>
        </div>
      `
    });

    res.status(201).json({
      message: "Consultation booked and confirmed!",
      bookingReference,
      status: "Confirmed"
    });
  } catch (error) {
    res.status(500).json({ message: "Failed to book consultation.", error: error.message });
  }
});

// GET /api/consultations
router.get("/consultations", verifyToken, async (req, res) => {
  try {
    await ensureBookingSchema();
    if (req.user.role === "admin" || req.user.role === "consultant") {
      const [rows] = await db.query("SELECT * FROM consultations ORDER BY created_at DESC");
      return res.json(rows);
    }

    const [rows] = await db.query(
      "SELECT * FROM consultations WHERE client_id = ? OR client_email = ? ORDER BY created_at DESC",
      [req.user.id, req.user.email]
    );
    res.json(rows);
  } catch (error) {
    res.status(500).json({ message: "Failed to load consultations.", error: error.message });
  }
});

// PATCH /api/consultations/:id/status (Customer Self-Service Cancel/Reschedule OR Provider Status Update)
router.patch("/consultations/:id/status", verifyToken, async (req, res) => {
  try {
    await ensureBookingSchema();
    const { status, slotDate, slotTime } = req.body;
    const allowedStatuses = ["Confirmed", "Rescheduled", "Completed", "Cancelled"];
    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({ message: "Invalid booking status." });
    }

    const [existingRows] = await db.query("SELECT * FROM consultations WHERE id = ?", [req.params.id]);
    const booking = existingRows[0];
    if (!booking) {
      return res.status(404).json({ message: "Booking not found." });
    }

    const isStaff = req.user.role === "admin" || req.user.role === "consultant";
    const isOwner =
      Number(booking.client_id) === Number(req.user.id) ||
      (booking.client_email || "").toLowerCase() === (req.user.email || "").toLowerCase();

    if (!isStaff && !isOwner) {
      return res.status(403).json({ message: "You are not authorized to modify this booking." });
    }

    if (status === "Rescheduled" && slotDate && slotTime) {
      const [conflicts] = await db.query(
        `SELECT id FROM consultations
         WHERE id != ? AND slot_date = ? AND slot_time = ?
         AND COALESCE(status, 'Confirmed') != 'Cancelled'
         LIMIT 1`,
        [req.params.id, slotDate, slotTime]
      );
      if (conflicts.length > 0) {
        return res.status(409).json({
          message: `Cannot reschedule: ${slotTime} on ${slotDate} is already booked.`
        });
      }

      await db.query(
        "UPDATE consultations SET status = 'Rescheduled', slot_date = ?, slot_time = ? WHERE id = ?",
        [slotDate, slotTime, req.params.id]
      );
      return res.json({ message: `Appointment rescheduled to ${slotDate} (${slotTime}).` });
    }

    await db.query("UPDATE consultations SET status = ? WHERE id = ?", [status, req.params.id]);
    res.json({
      message:
        status === "Cancelled"
          ? "Appointment cancelled and time slot released."
          : `Appointment marked as ${status}.`
    });
  } catch (error) {
    res.status(500).json({ message: "Failed to update booking status.", error: error.message });
  }
});

// DELETE /api/consultations/:id (Soft-cancel or remove record)
router.delete("/consultations/:id", verifyToken, async (req, res) => {
  try {
    await ensureBookingSchema();
    await db.query("UPDATE consultations SET status = 'Cancelled' WHERE id = ?", [req.params.id]);
    res.json({ message: "Consultation cancelled and time slot released." });
  } catch (error) {
    res.status(500).json({ message: "Failed to cancel consultation.", error: error.message });
  }
});

// GET /api/compliance
router.get("/compliance", verifyToken, async (req, res) => {
  try {
    if (req.user.role === "admin" || req.user.role === "consultant") {
      const [rows] = await db.query(
        `SELECT cr.*, u.full_name AS client_name, u.email AS client_email 
         FROM compliance_records cr 
         JOIN users u ON cr.client_id = u.id 
         ORDER BY cr.updated_at DESC`
      );
      return res.json(rows);
    }

    const [rows] = await db.query("SELECT * FROM compliance_records WHERE client_id = ?", [req.user.id]);
    res.json(rows);
  } catch (error) {
    res.status(500).json({ message: "Failed to load compliance records.", error: error.message });
  }
});

// PATCH /api/compliance/:id
router.patch("/compliance/:id", verifyToken, authorizeRoles("consultant", "admin"), async (req, res) => {
  try {
    const { status, verificationState, note } = req.body;
    await db.query(
      "UPDATE compliance_records SET status = ?, verification_state = ?, note = ? WHERE id = ?",
      [status, verificationState || "Verified by QCS", note || "", req.params.id]
    );
    res.json({ message: "Compliance status updated successfully!" });
  } catch (error) {
    res.status(500).json({ message: "Failed to update compliance record.", error: error.message });
  }
});

// GET /api/service-requests
router.get("/service-requests", verifyToken, async (req, res) => {
  try {
    if (req.user.role === "admin" || req.user.role === "consultant") {
      const [rows] = await db.query(
        `SELECT sr.*, u.full_name AS client_name, u.email AS client_email 
         FROM service_requests sr 
         JOIN users u ON sr.client_id = u.id 
         ORDER BY sr.created_at DESC`
      );
      return res.json(rows);
    }

    const [rows] = await db.query(
      "SELECT * FROM service_requests WHERE client_id = ? ORDER BY created_at DESC",
      [req.user.id]
    );
    res.json(rows);
  } catch (error) {
    res.status(500).json({ message: "Failed to load service requests.", error: error.message });
  }
});

// POST /api/service-requests (+ Live Gmail Alert)
router.post("/service-requests", verifyToken, async (req, res) => {
  try {
    const { serviceTitle, instructions } = req.body;
    if (!serviceTitle) {
      return res.status(400).json({ message: "Please select a service." });
    }

    const referenceNumber = "QCS-REQ-" + Math.floor(10000 + Math.random() * 90000);
    const latestUpdate = instructions || "Received by Queen Corporate Services Ltd for initial review.";
    const clientAction = "Awaiting QCS scope & fee confirmation.";

    const [result] = await db.query(
      `INSERT INTO service_requests (reference_number, client_id, service_title, status, latest_update, client_action)
       VALUES (?, ?, ?, 'Request submitted', ?, ?)`,
      [referenceNumber, req.user.id, serviceTitle, latestUpdate, clientAction]
    );

    await sendAlertEmail({
      subject: `[New Service Request ${referenceNumber}] ${serviceTitle}`,
      html: `
        <div style="font-family: Arial, sans-serif; padding: 16px; border: 1px solid #e2e8f0; border-radius: 8px;">
          <h2 style="color: #0a2540;">New Corporate Service Request (${referenceNumber})</h2>
          <p><strong>Client:</strong> ${req.user.fullName} (${req.user.email})</p>
          <p><strong>Service:</strong> ${serviceTitle}</p>
          <p><strong>Instructions:</strong> ${latestUpdate}</p>
        </div>
      `
    });

    res.status(201).json({
      id: result.insertId,
      reference_number: referenceNumber,
      service_title: serviceTitle,
      status: "Request submitted",
      latest_update: latestUpdate,
      client_action: clientAction,
      created_at: new Date().toISOString()
    });
  } catch (error) {
    res.status(500).json({ message: "Failed to submit service request.", error: error.message });
  }
});

// PATCH /api/service-requests/:id
router.patch("/service-requests/:id", verifyToken, authorizeRoles("consultant", "admin"), async (req, res) => {
  try {
    const { status, latestUpdate, clientAction } = req.body;
    await db.query(
      "UPDATE service_requests SET status = ?, latest_update = ?, client_action = ? WHERE id = ?",
      [status, latestUpdate, clientAction, req.params.id]
    );
    res.json({ message: "Service request updated!" });
  } catch (error) {
    res.status(500).json({ message: "Failed to update service request.", error: error.message });
  }
});

// GET /api/documents
router.get("/documents", verifyToken, async (req, res) => {
  try {
    await ensureDocumentsSchema();
    if (req.user.role === "admin" || req.user.role === "consultant") {
      const [rows] = await db.query(
        `SELECT d.id, d.client_id, d.doc_name, d.category, d.business_name, d.issue_date, d.expiry_date,
                d.verified, d.uploaded_by, d.mime_type, d.file_size, d.review_note, d.created_at,
                (d.file_data IS NOT NULL AND LENGTH(d.file_data) > 0) AS has_file,
                u.full_name AS client_name, u.email AS client_email
         FROM documents d
         LEFT JOIN users u ON d.client_id = u.id
         ORDER BY d.created_at DESC`
      );
      return res.json(rows);
    }

    const [rows] = await db.query(
      `SELECT d.id, d.client_id, d.doc_name, d.category, d.business_name, d.issue_date, d.expiry_date,
              d.verified, d.uploaded_by, d.mime_type, d.file_size, d.review_note, d.created_at,
              (d.file_data IS NOT NULL AND LENGTH(d.file_data) > 0) AS has_file
       FROM documents d
       WHERE d.client_id = ?
       ORDER BY d.created_at DESC`,
      [req.user.id]
    );
    res.json(rows);
  } catch (error) {
    res.status(500).json({ message: "Failed to load documents.", error: error.message });
  }
});

// GET /api/documents/:id (Fetch full document including file_data for inspection/download)
router.get("/documents/:id", verifyToken, async (req, res) => {
  try {
    await ensureDocumentsSchema();
    const [rows] = await db.query(
      `SELECT d.*, u.full_name AS client_name, u.email AS client_email
       FROM documents d
       LEFT JOIN users u ON d.client_id = u.id
       WHERE d.id = ? LIMIT 1`,
      [req.params.id]
    );
    if (rows.length === 0) {
      return res.status(404).json({ message: "Document not found." });
    }

    const doc = rows[0];
    const isStaff = req.user.role === "admin" || req.user.role === "consultant";
    if (!isStaff && Number(doc.client_id) !== Number(req.user.id)) {
      return res.status(403).json({ message: "Forbidden: You cannot access this document." });
    }

    res.json(doc);
  } catch (error) {
    res.status(500).json({ message: "Failed to load document.", error: error.message });
  }
});

// POST /api/documents
router.post("/documents", verifyToken, async (req, res) => {
  try {
    await ensureDocumentsSchema();
    const {
      docName,
      category,
      businessName,
      expiryDate,
      mimeType,
      fileSize,
      fileData,
      clientEmail,
      uploadedBy,
      verified
    } = req.body;
    if (!docName) {
      return res.status(400).json({ message: "Document title is required." });
    }

    let targetClientId = req.user.id;
    const isStaff = req.user.role === "admin" || req.user.role === "consultant";
    if (isStaff && clientEmail) {
      const [clientRows] = await db.query(
        "SELECT id FROM users WHERE LOWER(TRIM(email)) = ? LIMIT 1",
        [clientEmail.trim().toLowerCase()]
      );
      if (clientRows.length > 0) {
        targetClientId = clientRows[0].id;
      }
    }

    const issueDate = new Date().toISOString().slice(0, 10);
    const isVerified = typeof verified === "boolean" ? verified : isStaff;
    const uploaderLabel = uploadedBy || (isStaff ? req.user.fullName || "QCS Admin" : req.user.fullName || "Client");

    const [result] = await db.query(
      `INSERT INTO documents
       (client_id, doc_name, category, business_name, issue_date, expiry_date, verified, uploaded_by, mime_type, file_size, file_data)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        targetClientId,
        docName,
        category || "CAC Incorporation",
        businessName || "",
        issueDate,
        expiryDate || "No Expiry",
        isVerified ? 1 : 0,
        uploaderLabel,
        mimeType || null,
        Number(fileSize) || 0,
        fileData || null
      ]
    );

    res.status(201).json({
      id: result.insertId,
      client_id: targetClientId,
      doc_name: docName,
      category: category || "CAC Incorporation",
      business_name: businessName || "",
      issue_date: issueDate,
      expiry_date: expiryDate || "No Expiry",
      verified: isVerified ? 1 : 0,
      uploaded_by: uploaderLabel,
      mime_type: mimeType || null,
      file_size: Number(fileSize) || 0,
      has_file: Boolean(fileData)
    });
  } catch (error) {
    res.status(500).json({ message: "Failed to save document.", error: error.message });
  }
});

// PATCH /api/documents/:id/verify
router.patch("/documents/:id/verify", verifyToken, authorizeRoles("consultant", "admin"), async (req, res) => {
  try {
    await ensureDocumentsSchema();
    const { verified, reviewNote } = req.body || {};
    const [existing] = await db.query("SELECT verified FROM documents WHERE id = ? LIMIT 1", [req.params.id]);
    if (existing.length === 0) {
      return res.status(404).json({ message: "Document not found." });
    }

    const nextVerified = typeof verified === "boolean" ? verified : !existing[0].verified;
    await db.query(
      "UPDATE documents SET verified = ?, review_note = ? WHERE id = ?",
      [nextVerified ? 1 : 0, reviewNote || null, req.params.id]
    );
    res.json({
      id: Number(req.params.id),
      verified: nextVerified,
      reviewNote: reviewNote || "",
      message: nextVerified ? "Document verified by QCS!" : "Document marked as pending review."
    });
  } catch (error) {
    res.status(500).json({ message: "Failed to verify document.", error: error.message });
  }
});

// GET /api/admin/users (Executive Admin sees all registered client & staff accounts)
router.get("/admin/users", verifyToken, authorizeRoles("admin"), async (req, res) => {
  try {
    await ensureUsersSchema();
    const [rows] = await db.query(
      "SELECT id, full_name, email, phone, role, staff_role, specialty, is_active, created_at FROM users ORDER BY created_at DESC"
    );
    res.json(rows);
  } catch (error) {
    res.status(500).json({ message: "Failed to load users.", error: error.message });
  }
});

// POST /api/admin/staff (Executive Admin creates Consultant or Co-Admin account in MySQL)
router.post("/admin/staff", verifyToken, authorizeRoles("admin"), async (req, res) => {
  try {
    const { fullName, email, phone, role, staffRole, specialty, password } = req.body;
    if (!fullName || !email || !password) {
      return res.status(400).json({ message: "Full name, email, and initial password are required." });
    }
    if (password.length < 6) {
      return res.status(400).json({ message: "Password must be at least 6 characters." });
    }

    const cleanEmail = email.trim().toLowerCase();
    const pwdCol = await ensureUsersSchema();

    const dbRole =
      role === "admin" || role === "Super Admin" || staffRole === "Super Admin"
        ? "admin"
        : "consultant";
    const resolvedStaffRole =
      staffRole ||
      (role && role !== "admin" && role !== "consultant"
        ? role
        : dbRole === "admin"
        ? "Super Admin"
        : "Senior Corporate Consultant");

    const [existing] = await db.query(
      "SELECT id FROM users WHERE LOWER(TRIM(email)) = ?",
      [cleanEmail]
    );
    if (existing.length > 0) {
      return res.status(409).json({ message: "An account with this email already exists." });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const [result] = await db.query(
      `INSERT INTO users (full_name, email, phone, ${pwdCol}, role, staff_role, specialty, is_active) VALUES (?, ?, ?, ?, ?, ?, ?, 1)`,
      [
        fullName.trim(),
        cleanEmail,
        (phone || "").trim(),
        hashedPassword,
        dbRole,
        resolvedStaffRole,
        (specialty || "").trim()
      ]
    );

    res.status(201).json({
      id: result.insertId,
      full_name: fullName.trim(),
      email: cleanEmail,
      phone: (phone || "").trim(),
      role: dbRole,
      staff_role: resolvedStaffRole,
      specialty: (specialty || "").trim(),
      is_active: 1,
      message: `${resolvedStaffRole} account created! They can now sign in with ${cleanEmail}.`
    });
  } catch (error) {
    res.status(500).json({ message: "Failed to create staff account.", error: error.message });
  }
});

// PATCH /api/admin/users/:id/access (Revoke or restore portal access for any client or staff member)
router.patch("/admin/users/:id/access", verifyToken, authorizeRoles("admin"), async (req, res) => {
  try {
    await ensureUsersSchema();
    if (Number(req.params.id) === Number(req.user.id)) {
      return res.status(400).json({ message: "You cannot revoke your own active admin session." });
    }

    const [rows] = await db.query("SELECT id, full_name, email, role, is_active FROM users WHERE id = ? LIMIT 1", [
      req.params.id
    ]);
    if (rows.length === 0) {
      return res.status(404).json({ message: "User account not found." });
    }

    const currentActive = rows[0].is_active !== 0;
    const nextActive =
      typeof req.body?.isActive === "boolean" ? req.body.isActive : !currentActive;

    await db.query("UPDATE users SET is_active = ? WHERE id = ?", [
      nextActive ? 1 : 0,
      req.params.id
    ]);

    res.json({
      id: Number(req.params.id),
      is_active: nextActive ? 1 : 0,
      message: nextActive
        ? `Portal access restored for ${rows[0].full_name}.`
        : `Portal access revoked for ${rows[0].full_name}.`
    });
  } catch (error) {
    res.status(500).json({ message: "Failed to update portal access.", error: error.message });
  }
});

// PATCH /api/admin/users/:id/password (Admin sets/updates a staff member's password)
router.patch("/admin/users/:id/password", verifyToken, authorizeRoles("admin"), async (req, res) => {
  try {
    const { password } = req.body;
    if (!password || password.length < 6) {
      return res.status(400).json({ message: "Password must be at least 6 characters." });
    }

    const pwdCol = await ensureUsersSchema();
    const hashedPassword = await bcrypt.hash(password, 10);
    const [result] = await db.query(`UPDATE users SET ${pwdCol} = ? WHERE id = ?`, [
      hashedPassword,
      req.params.id
    ]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "User account not found." });
    }

    res.json({ message: "Staff password updated successfully." });
  } catch (error) {
    res.status(500).json({ message: "Failed to update password.", error: error.message });
  }
});

// DELETE /api/admin/users/:id (Executive Admin removes a staff/user account)
router.delete("/admin/users/:id", verifyToken, authorizeRoles("admin"), async (req, res) => {
  try {
    if (Number(req.params.id) === Number(req.user.id)) {
      return res.status(400).json({ message: "You cannot delete your own active admin session." });
    }
    await db.query("DELETE FROM users WHERE id = ?", [req.params.id]);
    res.json({ message: "Account removed successfully." });
  } catch (error) {
    res.status(500).json({ message: "Failed to delete account.", error: error.message });
  }
});

module.exports = router;