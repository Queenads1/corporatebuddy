import { useState } from "react";
import { Link } from "react-router-dom";
import {
  mockServices,
  sampleComplianceRecords,
  sampleServiceRequests,
  sampleDocuments
} from "../data/mockServices";

export function ClientDashboard() {
  const savedUser = JSON.parse(localStorage.getItem("cb_user") || "{}");
  const [activeTab, setActiveTab] = useState("compliance");

  // Bookings State
  const [bookings, setBookings] = useState(() =>
    JSON.parse(localStorage.getItem("cb_bookings") || "[]")
  );

  // Service Requests State
  const [requests, setRequests] = useState(sampleServiceRequests);
  const [newReqService, setNewReqService] = useState(mockServices[0].title);
  const [newReqNote, setNewReqNote] = useState("");

  // Secure Document Vault State
  const [documents, setDocuments] = useState(sampleDocuments);
  const [docName, setDocName] = useState("");
  const [docCategory, setDocCategory] = useState("CAC Incorporation");
  const [docExpiry, setDocExpiry] = useState("");

  const handleSubmitServiceRequest = (e) => {
    e.preventDefault();
    const created = {
      ref: `QCS-REQ-2026-0${requests.length + 20}`,
      service: newReqService,
      submittedDate: new Date().toISOString().slice(0, 10),
      status: "Request submitted",
      latestUpdate: newReqNote || "Received by Queen Corporate Services Ltd for initial review.",
      clientAction: "Awaiting QCS scope & fee confirmation."
    };
    setRequests([created, ...requests]);
    setNewReqNote("");
    alert(`Service Request ${created.ref} submitted to QCS!`);
  };

  const handleUploadDocument = (e) => {
    e.preventDefault();
    if (!docName) return;
    const newDoc = {
      id: Date.now(),
      name: docName,
      category: docCategory,
      issueDate: new Date().toISOString().slice(0, 10),
      expiryDate: docExpiry || "No Expiry",
      verified: false
    };
    setDocuments([newDoc, ...documents]);
    setDocName("");
    setDocExpiry("");
    alert("Document stored privately in your Secure Document Vault.");
  };

  return (
    <main className="container" style={{ padding: "2.5rem 1.25rem", minHeight: "75vh" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "1rem", marginBottom: "1.5rem" }}>
        <div>
          <span className="badge">CLIENT COMPLIANCE & OPERATIONS PORTAL</span>
          <h1 style={{ marginTop: "0.35rem" }}>Welcome, {savedUser.fullName || "Business Owner"}</h1>
          <p style={{ color: "#64748b", fontSize: "0.92rem" }}>
            Sample Capstone Dashboard • Entity: <strong>Cheta Innovations Limited (RC 7184920)</strong>
          </p>
        </div>
        <Link to="/book" className="btn-accent">+ Book QCS Consultation</Link>
      </div>

      {/* Navigation Tabs */}
      <div className="dash-tabs">
        <button className={activeTab === "compliance" ? "dash-tab-btn active" : "dash-tab-btn"} onClick={() => setActiveTab("compliance")}>
          1. Compliance Overview
        </button>
        <button className={activeTab === "requests" ? "dash-tab-btn active" : "dash-tab-btn"} onClick={() => setActiveTab("requests")}>
          2. Service Requests ({requests.length})
        </button>
        <button className={activeTab === "vault" ? "dash-tab-btn active" : "dash-tab-btn"} onClick={() => setActiveTab("vault")}>
          3. Secure Document Vault ({documents.length})
        </button>
        <button className={activeTab === "appointments" ? "dash-tab-btn active" : "dash-tab-btn"} onClick={() => setActiveTab("appointments")}>
          4. Consultations ({bookings.length})
        </button>
      </div>

      {/* TAB 1: TRAFFIC-LIGHT COMPLIANCE OVERVIEW (Blueprint Section 5) */}
      {activeTab === "compliance" && (
        <section>
          <div className="form-card" style={{ marginBottom: "1.5rem" }}>
            <h2 style={{ marginBottom: "0.4rem" }}>Entity Compliance Status (Traffic-Light Monitor)</h2>
            <p style={{ color: "#475569", fontSize: "0.92rem", marginBottom: "1.5rem" }}>
              Status labels reflect entity-specific obligations, distinguishing records verified by QCS from client-declared files.
            </p>

            <div className="service-grid">
              {sampleComplianceRecords.map((rec) => (
                <div key={rec.id} style={{ border: "1px solid #e2e8f0", borderRadius: "12px", padding: "1.25rem", background: "#fff" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "0.5rem", marginBottom: "0.6rem", flexWrap: "wrap" }}>
                    <span
                      style={{
                        background: rec.bgColor,
                        color: rec.badgeColor,
                        fontWeight: 700,
                        fontSize: "0.78rem",
                        padding: "0.28rem 0.7rem",
                        borderRadius: "20px"
                      }}
                    >
                      {rec.status}
                    </span>
                    <small style={{ color: "#64748b", fontWeight: 600 }}>{rec.verification}</small>
                  </div>

                  <h3 style={{ fontSize: "1.05rem", marginBottom: "0.35rem" }}>{rec.obligation}</h3>
                  <p style={{ fontSize: "0.85rem", fontWeight: 700, color: "#315E9B", marginBottom: "0.4rem" }}>
                    Timeline: {rec.dueDate}
                  </p>
                  <p style={{ fontSize: "0.88rem", color: "#475569" }}>{rec.note}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* TAB 2: SERVICE REQUEST TRACKING (Blueprint Section 7) */}
      {activeTab === "requests" && (
        <section>
          <div className="form-card" style={{ marginBottom: "2rem" }}>
            <h3 style={{ marginBottom: "0.75rem" }}>Submit a New Corporate Service Request</h3>
            <form onSubmit={handleSubmitServiceRequest} style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "1rem", alignItems: "end" }}>
              <div>
                <label className="form-label">Select Service</label>
                <select value={newReqService} onChange={(e) => setNewReqService(e.target.value)} className="form-input">
                  {mockServices.map((s) => (
                    <option key={s.id} value={s.title}>{s.title}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="form-label">Specific Instructions</label>
                <input type="text" value={newReqNote} onChange={(e) => setNewReqNote(e.target.value)} placeholder="e.g., Need 2026 Annual Returns filed" className="form-input" />
              </div>
              <button type="submit" className="btn-primary" style={{ padding: "0.8rem" }}>
                Submit Request to QCS
              </button>
            </form>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
            {requests.map((req) => (
              <div key={req.ref} className="form-card">
                <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: "0.5rem", marginBottom: "0.5rem" }}>
                  <span className="badge">{req.ref} • Submitted {req.submittedDate}</span>
                  <span style={{ background: "#eff6ff", color: "#10243A", fontWeight: 700, padding: "0.25rem 0.75rem", borderRadius: "20px", fontSize: "0.82rem", border: "1px solid #C8A96B" }}>
                    Status: {req.status}
                  </span>
                </div>
                <h3>{req.service}</h3>
                <p style={{ color: "#475569", fontSize: "0.92rem", marginTop: "0.35rem" }}>
                  <strong>Latest Update:</strong> {req.latestUpdate}
                </p>
                <p style={{ color: "#b45309", fontSize: "0.9rem", marginTop: "0.3rem" }}>
                  <strong>Action Required From You:</strong> {req.clientAction}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* TAB 3: SECURE DOCUMENT VAULT (Blueprint Section 6) */}
      {activeTab === "vault" && (
        <section>
          <div className="form-card" style={{ marginBottom: "2rem" }}>
            <h3 style={{ marginBottom: "0.4rem" }}>Upload to Private Document Vault</h3>
            <p style={{ color: "#64748b", fontSize: "0.88rem", marginBottom: "1rem" }}>
              Files are stored privately with restricted role-based access and expiry tracking.
            </p>
            <form onSubmit={handleUploadDocument} style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "1rem", alignItems: "end" }}>
              <div>
                <label className="form-label">Document Title / File Name</label>
                <input type="text" required value={docName} onChange={(e) => setDocName(e.target.value)} placeholder="e.g., SCUML_Certificate_2026.pdf" className="form-input" />
              </div>
              <div>
                <label className="form-label">Category</label>
                <select value={docCategory} onChange={(e) => setDocCategory(e.target.value)} className="form-input">
                  <option>CAC Incorporation</option>
                  <option>Tax & TCC</option>
                  <option>SCUML / Regulatory</option>
                  <option>Trademark & IP</option>
                  <option>Resolutions & Corporate</option>
                </select>
              </div>
              <div>
                <label className="form-label">Expiry / Renewal Date</label>
                <input type="date" value={docExpiry} onChange={(e) => setDocExpiry(e.target.value)} className="form-input" />
              </div>
              <button type="submit" className="btn-accent" style={{ padding: "0.8rem" }}>
                Save to Vault
              </button>
            </form>
          </div>

          <div className="service-grid">
            {documents.map((doc) => (
              <div key={doc.id} className="form-card">
                <span className="badge">{doc.category}</span>
                <h3 style={{ fontSize: "1.05rem", wordBreak: "break-word" }}>{doc.name}</h3>
                <p style={{ fontSize: "0.85rem", color: "#64748b", marginTop: "0.4rem" }}>
                  Uploaded: {doc.issueDate} • Expiry: <strong>{doc.expiryDate}</strong>
                </p>
                <p style={{ fontSize: "0.82rem", fontWeight: 700, color: doc.verified ? "#15803d" : "#b45309", marginTop: "0.4rem" }}>
                  {doc.verified ? "✓ Verified by QCS" : "Client Uploaded (Pending QCS Verification)"}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* TAB 4: BOOKED CONSULTATIONS */}
      {activeTab === "appointments" && (
        <section>
          {bookings.length === 0 ? (
            <div className="form-card" style={{ textAlign: "center" }}>
              <h3>No Consultations Booked Yet</h3>
              <p style={{ color: "#64748b", margin: "0.5rem 0 1.25rem" }}>
                Schedule an introductory or full advisory session with Queen Corporate Services Ltd.
              </p>
              <Link to="/book" className="btn-primary">Book Consultation Now</Link>
            </div>
          ) : (
            <div className="service-grid">
              {bookings.map((b) => (
                <div key={b.id} className="form-card">
                  <span className="badge">{b.reference} • {b.status}</span>
                  <h3>{b.category}</h3>
                  <p style={{ fontSize: "0.88rem", color: "#475569", marginTop: "0.4rem" }}>
                    <strong>Consultant:</strong> {b.consultantName}
                  </p>
                  <p style={{ fontSize: "0.88rem", color: "#475569" }}>
                    <strong>Schedule:</strong> {b.date} at {b.time} ({b.duration})
                  </p>
                  <p style={{ fontSize: "0.88rem", color: "#475569" }}>
                    <strong>Format:</strong> {b.meetingFormat}
                  </p>
                  <button
                    onClick={() => {
                      const updated = bookings.filter((item) => item.id !== b.id);
                      setBookings(updated);
                      localStorage.setItem("cb_bookings", JSON.stringify(updated));
                    }}
                    className="btn-outline"
                    style={{ marginTop: "1rem" }}
                  >
                    Cancel Appointment
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>
      )}
    </main>
  );
}

export function ConsultantDashboard() {
  const bookings = JSON.parse(localStorage.getItem("cb_bookings") || "[]");

  return (
    <main className="container" style={{ padding: "2.5rem 1.25rem", minHeight: "75vh" }}>
      <span className="badge">QCS CONSULTANT DESK • UCHEDU CHIDIMMA ESTHER, SICBC</span>
      <h1 style={{ marginTop: "0.35rem", marginBottom: "1.5rem" }}>Assigned Consultations & Active Filings</h1>

      <div className="service-grid">
        {bookings.length === 0 ? (
          <div className="form-card">
            <p>No new client bookings yet. Bookings made on the website will appear here automatically.</p>
          </div>
        ) : (
          bookings.map((b) => (
            <div key={b.id} className="form-card">
              <span className="badge">{b.reference} • {b.date} ({b.time})</span>
              <h3>{b.category}</h3>
              <p style={{ fontSize: "0.9rem", color: "#475569" }}>Client: {b.clientName} ({b.clientPhone})</p>
              <p style={{ fontSize: "0.9rem", color: "#475569" }}>Format: {b.meetingFormat}</p>
            </div>
          ))
        )}
      </div>
    </main>
  );
}

export function AdminDashboard() {
  const bookings = JSON.parse(localStorage.getItem("cb_bookings") || "[]");

  return (
    <main className="container" style={{ padding: "2.5rem 1.25rem", minHeight: "75vh" }}>
      <span className="badge">QCS EXECUTIVE ADMINISTRATION</span>
      <h1 style={{ marginTop: "0.35rem", marginBottom: "1.5rem" }}>Queen Corporate Services Ltd Operations</h1>

      <div className="stats-grid">
        <div className="stat-card">
          <h2>{mockServices.length}</h2>
          <p>Lifecycle Service Categories</p>
        </div>
        <div className="stat-card">
          <h2>{bookings.length}</h2>
          <p>Upcoming Consultations</p>
        </div>
        <div className="stat-card">
          <h2>2,000+</h2>
          <p>Registered Entities Managed</p>
        </div>
      </div>
    </main>
  );
}