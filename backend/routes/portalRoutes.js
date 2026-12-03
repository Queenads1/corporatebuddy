const express = require("express");
const db = require("../config/db");
const { verifyToken, authorizeRoles } = require("../middleware/authMiddleware");
const { sendAlertEmail } = require("../config/mailer");

const router = express.Router();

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

    // Send instant Gmail alert to Coach Queen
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

// POST /api/consultations (Book a Consultation + Live Gmail Alert)
router.post("/consultations", async (req, res) => {
  try {
    const {
      clientId,
      clientName,
      clientEmail,
      clientPhone,
      businessName,
      businessType,
      category,
      meetingFormat,
      slotDate,
      slotTime,
      fee,
      notes
    } = req.body;

    if (!clientName || !clientEmail || !clientPhone || !category || !slotDate || !slotTime) {
      return res.status(400).json({ message: "Please complete all required booking fields." });
    }

    const bookingReference = "QCS-" + Math.floor(100000 + Math.random() * 900000);

    await db.query(
      `INSERT INTO consultations 
      (booking_reference, client_id, client_name, client_email, client_phone, business_name, business_type, category, meeting_format, slot_date, slot_time, fee, notes)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        bookingReference,
        clientId || null,
        clientName,
        clientEmail,
        clientPhone,
        businessName || "",
        businessType || "",
        category,
        meetingFormat || "Google Meet (Video)",
        slotDate,
        slotTime,
        fee || 0,
        notes || ""
      ]
    );

    // Send instant Gmail alert for new consultation booking
    await sendAlertEmail({
      subject: `[New Consultation ${bookingReference}] ${clientName} — ${category}`,
      html: `
        <div style="font-family: Arial, sans-serif; padding: 16px; border: 1px solid #e2e8f0; border-radius: 8px;">
          <h2 style="color: #0a2540;">New Consultation Booked (${bookingReference})</h2>
          <p><strong>Client:</strong> ${clientName} (${clientEmail} | ${clientPhone})</p>
          <p><strong>Entity:</strong> ${businessName || "Not provided"} (${businessType || "N/A"})</p>
          <p><strong>Topic:</strong> ${category}</p>
          <p><strong>Schedule:</strong> ${slotDate} at ${slotTime} (${meetingFormat})</p>
          <p><strong>Notes:</strong> ${notes}</p>
        </div>
      `
    });

    res.status(201).json({
      message: "Consultation booked successfully!",
      bookingReference
    });
  } catch (error) {
    res.status(500).json({ message: "Failed to book consultation.", error: error.message });
  }
});

// GET /api/consultations
router.get("/consultations", verifyToken, async (req, res) => {
  try {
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

// DELETE /api/consultations/:id
router.delete("/consultations/:id", verifyToken, async (req, res) => {
  try {
    await db.query("DELETE FROM consultations WHERE id = ?", [req.params.id]);
    res.json({ message: "Consultation cancelled." });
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
    if (req.user.role === "admin" || req.user.role === "consultant") {
      const [rows] = await db.query(
        `SELECT d.*, u.full_name AS client_name, u.email AS client_email 
         FROM documents d 
         JOIN users u ON d.client_id = u.id 
         ORDER BY d.created_at DESC`
      );
      return res.json(rows);
    }

    const [rows] = await db.query(
      "SELECT * FROM documents WHERE client_id = ? ORDER BY created_at DESC",
      [req.user.id]
    );
    res.json(rows);
  } catch (error) {
    res.status(500).json({ message: "Failed to load documents.", error: error.message });
  }
});

// POST /api/documents
router.post("/documents", verifyToken, async (req, res) => {
  try {
    const { docName, category, expiryDate } = req.body;
    if (!docName) {
      return res.status(400).json({ message: "Document title is required." });
    }

    const issueDate = new Date().toISOString().slice(0, 10);
    const [result] = await db.query(
      "INSERT INTO documents (client_id, doc_name, category, issue_date, expiry_date, verified) VALUES (?, ?, ?, ?, ?, FALSE)",
      [req.user.id, docName, category || "CAC Incorporation", issueDate, expiryDate || "No Expiry"]
    );

    res.status(201).json({
      id: result.insertId,
      doc_name: docName,
      category: category || "CAC Incorporation",
      issue_date: issueDate,
      expiry_date: expiryDate || "No Expiry",
      verified: 0
    });
  } catch (error) {
    res.status(500).json({ message: "Failed to save document.", error: error.message });
  }
});

// PATCH /api/documents/:id/verify
router.patch("/documents/:id/verify", verifyToken, authorizeRoles("consultant", "admin"), async (req, res) => {
  try {
    await db.query("UPDATE documents SET verified = TRUE WHERE id = ?", [req.params.id]);
    res.json({ message: "Document verified by QCS!" });
  } catch (error) {
    res.status(500).json({ message: "Failed to verify document.", error: error.message });
  }
});

// GET /api/admin/users (Executive Admin sees all registered accounts)
router.get("/admin/users", verifyToken, authorizeRoles("admin"), async (req, res) => {
  try {
    const [rows] = await db.query(
      "SELECT id, full_name, email, phone, role, created_at FROM users ORDER BY created_at DESC"
    );
    res.json(rows);
  } catch (error) {
    res.status(500).json({ message: "Failed to load users.", error: error.message });
  }
});

module.exports = router;