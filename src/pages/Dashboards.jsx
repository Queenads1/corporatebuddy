import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  mockServices,
  sampleComplianceRecords,
  sampleServiceRequests,
  sampleDocuments
} from "../data/mockServices";
import { API_BASE_URL, getAuthHeaders } from "../api";

const UPCOMING_DATES = [
  "Wednesday, 16 Dec 2026",
  "Friday, 18 Dec 2026",
  "Monday, 21 Dec 2026",
  "Wednesday, 23 Dec 2026",
  "Monday, 28 Dec 2026"
];

const STANDARD_TIME_SLOTS = ["10:00 AM", "12:00 PM", "2:00 PM", "4:00 PM"];

function getBadgeStyle(status) {
  if (!status) return { bgColor: "#f1f5f9", badgeColor: "#475569" };
  if (status.startsWith("Green")) return { bgColor: "#dcfce7", badgeColor: "#15803d" };
  if (status.startsWith("Yellow")) return { bgColor: "#fef9c3", badgeColor: "#a16207" };
  if (status.startsWith("Red")) return { bgColor: "#fee2e2", badgeColor: "#b91c1c" };
  return { bgColor: "#f1f5f9", badgeColor: "#475569" };
}

function getBookingStatusStyle(status) {
  const s = (status || "Confirmed").toLowerCase();
  if (s === "cancelled") return { background: "#fee2e2", color: "#b91c1c", border: "1px solid #fecaca" };
  if (s === "completed") return { background: "#dcfce7", color: "#15803d", border: "1px solid #bbf7d0" };
  if (s === "rescheduled") return { background: "#fef3c7", color: "#92400e", border: "1px solid #fde68a" };
  return { background: "#eff6ff", color: "#1e40af", border: "1px solid #bfdbfe" };
}

// Shared Luxury Executive Sidebar Shell for Consultant & Admin Portals
function ExecutiveWorkspaceShell({
  roleBadge,
  portalTitle,
  userName,
  userEmail,
  navItems,
  activeTab,
  setActiveTab,
  children
}) {
  const handleLogout = () => {
    localStorage.removeItem("cb_token");
    localStorage.removeItem("cb_user");
    window.location.href = "/admin-login";
  };

  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "270px 1fr",
        minHeight: "100vh",
        background: "#f4f6f9"
      }}
    >
      {/* Deep Navy & Champagne Gold Sidebar */}
      <aside
        style={{
          background: "linear-gradient(180deg, #07192c 0%, #0d2642 100%)",
          color: "#ffffff",
          padding: "1.75rem 1.25rem",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          borderRight: "1px solid rgba(200, 169, 107, 0.25)"
        }}
      >
        <div>
          <div style={{ paddingBottom: "1.25rem", borderBottom: "1px solid rgba(255,255,255,0.12)", marginBottom: "1.5rem" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "0.65rem" }}>
              <div
                style={{
                  width: "36px",
                  height: "36px",
                  borderRadius: "9px",
                  background: "#c8a96b",
                  color: "#07192c",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontWeight: 900,
                  fontSize: "1.1rem"
                }}
              >
                Q
              </div>
              <div>
                <div style={{ fontSize: "0.7rem", fontWeight: 800, letterSpacing: "0.1em", color: "#c8a96b", textTransform: "uppercase" }}>
                  {roleBadge}
                </div>
                <div style={{ fontSize: "0.95rem", fontWeight: 700, color: "#ffffff" }}>
                  {portalTitle}
                </div>
              </div>
            </div>
          </div>

          <nav style={{ display: "flex", flexDirection: "column", gap: "0.4rem" }}>
            {navItems.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    width: "100%",
                    padding: "0.78rem 0.95rem",
                    borderRadius: "10px",
                    border: "none",
                    background: isActive ? "rgba(200, 169, 107, 0.18)" : "transparent",
                    color: isActive ? "#f3d999" : "#cbd5e1",
                    fontWeight: isActive ? 700 : 500,
                    fontSize: "0.9rem",
                    cursor: "pointer",
                    textAlign: "left",
                    borderLeft: isActive ? "3px solid #c8a96b" : "3px solid transparent",
                    transition: "all 0.18s ease"
                  }}
                >
                  <span>{item.label}</span>
                  {typeof item.count === "number" && (
                    <span
                      style={{
                        background: isActive ? "#c8a96b" : "rgba(255,255,255,0.12)",
                        color: isActive ? "#07192c" : "#e2e8f0",
                        fontSize: "0.74rem",
                        fontWeight: 800,
                        padding: "0.15rem 0.55rem",
                        borderRadius: "999px"
                      }}
                    >
                      {item.count}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <div style={{ borderTop: "1px solid rgba(255,255,255,0.12)", paddingTop: "1.1rem" }}>
          <div style={{ marginBottom: "0.85rem" }}>
            <div style={{ fontSize: "0.86rem", fontWeight: 700, color: "#ffffff" }}>
              {userName || "QCS Specialist"}
            </div>
            <div style={{ fontSize: "0.76rem", color: "#94a3b8" }}>{userEmail}</div>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            style={{
              width: "100%",
              padding: "0.65rem",
              borderRadius: "8px",
              border: "1px solid rgba(200, 169, 107, 0.45)",
              background: "transparent",
              color: "#f3d999",
              fontWeight: 700,
              fontSize: "0.82rem",
              cursor: "pointer"
            }}
          >
            Sign Out Securely
          </button>
        </div>
      </aside>

      {/* Main Executive Canvas */}
      <main style={{ padding: "2.25rem 2.5rem", maxWidth: "1360px", width: "100%" }}>
        {children}
      </main>
    </div>
  );
}

// ============================================================================
// 1. CLIENT PORTAL DASHBOARD
// ============================================================================
export function ClientDashboard() {
  const savedUser = JSON.parse(localStorage.getItem("cb_user") || "{}");
  const [activeTab, setActiveTab] = useState("appointments");
  const [statusBanner, setStatusBanner] = useState("");
  const [errorBanner, setErrorBanner] = useState("");

  // Live MySQL Compliance Records
  const [complianceRecords, setComplianceRecords] = useState(sampleComplianceRecords);

  // Live MySQL Bookings State & Reschedule Modal State
  const [bookings, setBookings] = useState([]);
  const [rescheduleId, setRescheduleId] = useState(null);
  const [newSlotDate, setNewSlotDate] = useState(UPCOMING_DATES[0]);
  const [newSlotTime, setNewSlotTime] = useState(STANDARD_TIME_SLOTS[0]);
  const [confirmCancelId, setConfirmCancelId] = useState(null);

  // Service Requests State
  const [requests, setRequests] = useState(sampleServiceRequests);
  const [newReqService, setNewReqService] = useState(mockServices[0].title);
  const [newReqNote, setNewReqNote] = useState("");

  // Secure Document Vault State
  const [documents, setDocuments] = useState(sampleDocuments);
  const [docName, setDocName] = useState("");
  const [docCategory, setDocCategory] = useState("CAC Incorporation");
  const [docExpiry, setDocExpiry] = useState("");

  const loadLivePortalData = async () => {
    try {
      const [compRes, bookRes] = await Promise.all([
        fetch(`${API_BASE_URL}/compliance`, { headers: getAuthHeaders() }),
        fetch(`${API_BASE_URL}/consultations`, { headers: getAuthHeaders() })
      ]);

      if (compRes.ok) {
        const compData = await compRes.json();
        if (compData.length > 0) {
          setComplianceRecords(
            compData.map((row) => {
              const colors = getBadgeStyle(row.status);
              return {
                id: row.id,
                obligation: row.obligation,
                dueDate: row.due_date,
                status: row.status,
                verification: row.verification_state,
                note: row.note,
                bgColor: colors.bgColor,
                badgeColor: colors.badgeColor
              };
            })
          );
        }
      }

      if (bookRes.ok) {
        const bookData = await bookRes.json();
        setBookings(bookData);
      }
    } catch (err) {
      console.error("Failed to load live MySQL portal data:", err);
    }
  };

  useEffect(() => {
    loadLivePortalData();
  }, []);

  // Self-Service Booking Cancellation (frees time slot in Aiven MySQL)
  const handleCancelBooking = async (booking) => {
    setErrorBanner("");
    setStatusBanner("");
    try {
      const res = await fetch(`${API_BASE_URL}/consultations/${booking.id}/status`, {
        method: "PATCH",
        headers: getAuthHeaders(),
        body: JSON.stringify({ status: "Cancelled" })
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorBanner(data.message || "Could not cancel booking.");
      } else {
        setStatusBanner(data.message || `Booking ${booking.booking_reference} cancelled and time slot released.`);
        setConfirmCancelId(null);
        await loadLivePortalData();
      }
    } catch {
      setErrorBanner("Network error cancelling booking.");
    }
  };

  // Self-Service Booking Rescheduling with Double-Booking Conflict Check
  const handleRescheduleBooking = async (e) => {
    e.preventDefault();
    if (!rescheduleId) return;
    setErrorBanner("");
    setStatusBanner("");

    try {
      const res = await fetch(`${API_BASE_URL}/consultations/${rescheduleId}/status`, {
        method: "PATCH",
        headers: getAuthHeaders(),
        body: JSON.stringify({
          status: "Rescheduled",
          slotDate: newSlotDate,
          slotTime: newSlotTime
        })
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorBanner(data.message || "Selected slot is already booked.");
      } else {
        setStatusBanner(data.message || "Appointment rescheduled!");
        setRescheduleId(null);
        await loadLivePortalData();
      }
    } catch {
      setErrorBanner("Network error rescheduling appointment.");
    }
  };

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
    setStatusBanner(`Service Request ${created.ref} submitted to QCS!`);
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
    setStatusBanner("Document stored privately in your Secure Document Vault.");
  };

  return (
    <main className="container" style={{ padding: "2.5rem 1.25rem", minHeight: "75vh" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "1rem", marginBottom: "1.5rem" }}>
        <div>
          <span className="badge">CLIENT APPOINTMENT & COMPLIANCE PORTAL</span>
          <h1 style={{ marginTop: "0.35rem" }}>Welcome, {savedUser.fullName || "Business Owner"}</h1>
          <p style={{ color: "#64748b", fontSize: "0.92rem" }}>
            Live Portal • Entity: <strong>{savedUser.fullName ? `${savedUser.fullName}'s Enterprise` : "Cheta Innovations Limited (RC 7184920)"}</strong>
          </p>
        </div>
        <Link to="/book" className="btn-accent">+ Book New Consultation</Link>
      </div>

      {statusBanner && (
        <div
          style={{
            background: "#dcfce7",
            color: "#166534",
            border: "1px solid #86efac",
            padding: "0.75rem 1rem",
            borderRadius: "10px",
            marginBottom: "1.25rem",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            fontWeight: 600
          }}
        >
          <span>✓ {statusBanner}</span>
          <button type="button" onClick={() => setStatusBanner("")} style={{ background: "none", border: "none", cursor: "pointer", fontWeight: 800 }}>✕</button>
        </div>
      )}

      {errorBanner && (
        <div
          style={{
            background: "#fef2f2",
            color: "#b91c1c",
            border: "1px solid #fca5a5",
            padding: "0.75rem 1rem",
            borderRadius: "10px",
            marginBottom: "1.25rem",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            fontWeight: 600
          }}
        >
          <span>⚠️ {errorBanner}</span>
          <button type="button" onClick={() => setErrorBanner("")} style={{ background: "none", border: "none", cursor: "pointer", fontWeight: 800 }}>✕</button>
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="dash-tabs">
        <button className={activeTab === "appointments" ? "dash-tab-btn active" : "dash-tab-btn"} onClick={() => setActiveTab("appointments")}>
          1. My Appointments ({bookings.length})
        </button>
        <button className={activeTab === "compliance" ? "dash-tab-btn active" : "dash-tab-btn"} onClick={() => setActiveTab("compliance")}>
          2. Compliance Overview
        </button>
        <button className={activeTab === "requests" ? "dash-tab-btn active" : "dash-tab-btn"} onClick={() => setActiveTab("requests")}>
          3. Service Requests ({requests.length})
        </button>
        <button className={activeTab === "vault" ? "dash-tab-btn active" : "dash-tab-btn"} onClick={() => setActiveTab("vault")}>
          4. Secure Document Vault ({documents.length})
        </button>
      </div>

      {/* TAB 1: BOOKED CONSULTATIONS & SELF-SERVICE CANCELLATION / RESCHEDULING */}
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
              {bookings.map((b) => {
                const currentStatus = b.status || "Confirmed";
                const isCancelled = currentStatus.toLowerCase() === "cancelled";
                const isCompleted = currentStatus.toLowerCase() === "completed";
                const badgeColors = getBookingStatusStyle(currentStatus);

                return (
                  <div key={b.id} className="form-card" style={{ display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
                    <div>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "0.5rem", flexWrap: "wrap" }}>
                        <span className="badge">{b.booking_reference}</span>
                        <span
                          style={{
                            ...badgeColors,
                            fontWeight: 700,
                            fontSize: "0.78rem",
                            padding: "0.25rem 0.7rem",
                            borderRadius: "999px"
                          }}
                        >
                          {currentStatus.toUpperCase()}
                        </span>
                      </div>

                      <h3 style={{ marginTop: "0.5rem" }}>{b.category}</h3>
                      <p style={{ fontSize: "0.88rem", color: "#475569", marginTop: "0.4rem" }}>
                        <strong>Advisor:</strong> {b.advisor_name || "Uchedu Chidimma Esther, SICBC"}
                      </p>
                      <p style={{ fontSize: "0.88rem", color: "#475569" }}>
                        <strong>Schedule:</strong> {b.slot_date} at {b.slot_time}
                      </p>
                      <p style={{ fontSize: "0.88rem", color: "#475569" }}>
                        <strong>Format:</strong> {b.meeting_format} • <strong>Fee:</strong>{" "}
                        {Number(b.fee || 0) === 0 ? "Free" : `₦${Number(b.fee).toLocaleString()}`}
                      </p>
                    </div>

                    {!isCancelled && !isCompleted && (
                      <div style={{ marginTop: "1.1rem", paddingTop: "0.85rem", borderTop: "1px solid #e2e8f0" }}>
                        {confirmCancelId === b.id ? (
                          <div style={{ background: "#fef2f2", padding: "0.75rem", borderRadius: "8px" }}>
                            <p style={{ fontSize: "0.84rem", color: "#991b1b", fontWeight: 600, marginBottom: "0.5rem" }}>
                              Cancel this appointment and release {b.slot_time}?
                            </p>
                            <div style={{ display: "flex", gap: "0.5rem" }}>
                              <button
                                type="button"
                                onClick={() => handleCancelBooking(b)}
                                style={{ padding: "0.4rem 0.75rem", borderRadius: "6px", border: "none", background: "#dc2626", color: "#fff", fontWeight: 600, fontSize: "0.82rem", cursor: "pointer" }}
                              >
                                Yes, Cancel
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmCancelId(null)}
                                className="btn-outline"
                                style={{ padding: "0.4rem 0.75rem", fontSize: "0.82rem" }}
                              >
                                Keep Booking
                              </button>
                            </div>
                          </div>
                        ) : (
                          <div style={{ display: "flex", gap: "0.6rem", flexWrap: "wrap" }}>
                            <button
                              type="button"
                              onClick={() => {
                                setRescheduleId(b.id);
                                setNewSlotDate(b.slot_date || UPCOMING_DATES[0]);
                                setNewSlotTime(b.slot_time || STANDARD_TIME_SLOTS[0]);
                              }}
                              className="btn-outline"
                              style={{ padding: "0.45rem 0.85rem", fontSize: "0.83rem" }}
                            >
                              Reschedule
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmCancelId(b.id)}
                              style={{
                                padding: "0.45rem 0.85rem",
                                borderRadius: "8px",
                                border: "1px solid #fca5a5",
                                background: "#fef2f2",
                                color: "#b91c1c",
                                fontWeight: 600,
                                fontSize: "0.83rem",
                                cursor: "pointer"
                              }}
                            >
                              Cancel Booking
                            </button>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {/* Inline Reschedule Drawer */}
          {rescheduleId && (
            <form
              onSubmit={handleRescheduleBooking}
              className="form-card"
              style={{ marginTop: "1.5rem", borderTop: "4px solid #f59e0b", maxWidth: "540px" }}
            >
              <h3>Reschedule Appointment</h3>
              <p style={{ fontSize: "0.85rem", color: "#64748b", marginBottom: "1rem" }}>
                Choose a new date and open time window. Double-booked slots are automatically validated.
              </p>

              <div className="grid-2" style={{ marginBottom: "1rem" }}>
                <div>
                  <label className="form-label">New Date</label>
                  <select value={newSlotDate} onChange={(e) => setNewSlotDate(e.target.value)} className="form-input">
                    {UPCOMING_DATES.map((d) => (
                      <option key={d} value={d}>{d}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="form-label">New Time Window</label>
                  <select value={newSlotTime} onChange={(e) => setNewSlotTime(e.target.value)} className="form-input">
                    {STANDARD_TIME_SLOTS.map((t) => (
                      <option key={t} value={t}>{t}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div style={{ display: "flex", gap: "0.75rem" }}>
                <button type="submit" className="btn-primary">Confirm New Time</button>
                <button type="button" onClick={() => setRescheduleId(null)} className="btn-outline">Close</button>
              </div>
            </form>
          )}
        </section>
      )}

      {/* TAB 2: TRAFFIC-LIGHT COMPLIANCE OVERVIEW */}
      {activeTab === "compliance" && (
        <section>
          <div className="form-card" style={{ marginBottom: "1.5rem" }}>
            <h2 style={{ marginBottom: "0.4rem" }}>Entity Compliance Status (Traffic-Light Monitor)</h2>
            <p style={{ color: "#475569", fontSize: "0.92rem", marginBottom: "1.5rem" }}>
              Status labels reflect entity-specific obligations, distinguishing records verified by QCS from client-declared files.
            </p>

            <div className="service-grid">
              {complianceRecords.map((rec) => (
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

      {/* TAB 3: SERVICE REQUEST TRACKING */}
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

      {/* TAB 4: SECURE DOCUMENT VAULT */}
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
    </main>
  );
}

// ============================================================================
// 2. LUXURY LEAD CONSULTANT ADVISORY DESK
// ============================================================================
export function ConsultantDashboard() {
  const savedUser = JSON.parse(localStorage.getItem("cb_user") || "{}");
  const [activeTab, setActiveTab] = useState("bookings");
  const [bookings, setBookings] = useState([]);
  const [complianceList, setComplianceList] = useState([]);
  const [inquiries, setInquiries] = useState([]);
  const [blockedSlots, setBlockedSlots] = useState([]);
  const [statusBanner, setStatusBanner] = useState("");
  const [bookingFilter, setBookingFilter] = useState("all");

  // Provider Availability Slot Controls
  const [blockAdvisor, setBlockAdvisor] = useState(savedUser.fullName || "All Advisors");
  const [blockDate, setBlockDate] = useState(UPCOMING_DATES[0]);
  const [blockTime, setBlockTime] = useState("2:00 PM");
  const [blockReason, setBlockReason] = useState("CAC / Court Regulatory Appearance");

  const loadStaffData = async () => {
    try {
      const [bookRes, compRes, inqRes, availRes] = await Promise.all([
        fetch(`${API_BASE_URL}/consultations`, { headers: getAuthHeaders() }),
        fetch(`${API_BASE_URL}/compliance`, { headers: getAuthHeaders() }),
        fetch(`${API_BASE_URL}/inquiries`, { headers: getAuthHeaders() }),
        fetch(`${API_BASE_URL}/availability`)
      ]);
      if (bookRes.ok) setBookings(await bookRes.json());
      if (compRes.ok) setComplianceList(await compRes.json());
      if (inqRes.ok) setInquiries(await inqRes.json());
      if (availRes.ok) {
        const availData = await availRes.json();
        setBlockedSlots(availData.blockedSlots || []);
      }
    } catch (err) {
      console.error("Failed to fetch consultant data:", err);
    }
  };

  useEffect(() => {
    loadStaffData();
  }, []);

  const handleBlockSlot = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(`${API_BASE_URL}/availability/block`, {
        method: "POST",
        headers: getAuthHeaders(),
        body: JSON.stringify({
          advisorName: blockAdvisor,
          slotDate: blockDate,
          slotTime: blockTime,
          reason: blockReason
        })
      });
      if (res.ok) {
        setStatusBanner(`Slot locked: ${blockTime} on ${blockDate} (${blockAdvisor}).`);
        await loadStaffData();
      }
    } catch {
      setStatusBanner("Could not update provider availability.");
    }
  };

  const handleUnblockSlot = async (slotId) => {
    try {
      const res = await fetch(`${API_BASE_URL}/availability/block/${slotId}`, {
        method: "DELETE",
        headers: getAuthHeaders()
      });
      if (res.ok) {
        setStatusBanner("Time slot re-opened for client appointments.");
        await loadStaffData();
      }
    } catch {
      setStatusBanner("Could not re-open slot.");
    }
  };

  const handleBookingStatusUpdate = async (bookingId, newStatus) => {
    try {
      const res = await fetch(`${API_BASE_URL}/consultations/${bookingId}/status`, {
        method: "PATCH",
        headers: getAuthHeaders(),
        body: JSON.stringify({ status: newStatus })
      });
      if (res.ok) {
        setStatusBanner(`Appointment status updated to ${newStatus}.`);
        await loadStaffData();
      }
    } catch {
      setStatusBanner("Error updating appointment status.");
    }
  };

  const handleVerifyStatus = async (id, newStatus, noteText) => {
    try {
      const res = await fetch(`${API_BASE_URL}/compliance/${id}`, {
        method: "PATCH",
        headers: getAuthHeaders(),
        body: JSON.stringify({
          status: newStatus,
          verificationState: "Verified by QCS",
          note: noteText
        })
      });
      if (res.ok) {
        setStatusBanner("Client compliance status verified and saved.");
        loadStaffData();
      }
    } catch {
      setStatusBanner("Error updating compliance status.");
    }
  };

  const myBookings =
    bookingFilter === "mine" && savedUser.fullName
      ? bookings.filter((b) =>
          (b.advisor_name || "").toLowerCase().includes(savedUser.fullName.toLowerCase())
        )
      : bookings;

  const navItems = [
    { id: "bookings", label: "Client Appointments", count: bookings.length },
    { id: "availability", label: "Availability & Slots", count: blockedSlots.length },
    { id: "compliance", label: "Compliance Review", count: complianceList.length },
    { id: "inquiries", label: "Client Enquiries", count: inquiries.length }
  ];

  return (
    <ExecutiveWorkspaceShell
      roleBadge="QCS Advisory Practice"
      portalTitle="Consultant Workspace"
      userName={savedUser.fullName || "Lead Consultant"}
      userEmail={savedUser.email || "consultant@queencorporate.ng"}
      navItems={navItems}
      activeTab={activeTab}
      setActiveTab={setActiveTab}
    >
      {/* Top Executive Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", flexWrap: "wrap", gap: "1rem", marginBottom: "1.75rem" }}>
        <div>
          <div style={{ fontSize: "0.76rem", fontWeight: 800, letterSpacing: "0.08em", color: "#b48a3e", textTransform: "uppercase" }}>
            Queen Corporate Services Ltd • Advisory Desk
          </div>
          <h1 style={{ fontSize: "1.85rem", color: "#0a2540", marginTop: "0.2rem" }}>
            Welcome, {savedUser.fullName || "Lead Consultant"}
          </h1>
          <p style={{ color: "#64748b", fontSize: "0.92rem" }}>
            Approve scheduled consultations, manage your open calendar slots, and verify client compliance filings.
          </p>
        </div>
        <div style={{ display: "flex", gap: "0.6rem" }}>
          <button
            type="button"
            onClick={() => setBookingFilter("all")}
            className={bookingFilter === "all" ? "btn-primary" : "btn-outline"}
            style={{ padding: "0.55rem 1rem", fontSize: "0.84rem" }}
          >
            All Practice Bookings ({bookings.length})
          </button>
          <button
            type="button"
            onClick={() => setBookingFilter("mine")}
            className={bookingFilter === "mine" ? "btn-primary" : "btn-outline"}
            style={{ padding: "0.55rem 1rem", fontSize: "0.84rem" }}
          >
            Assigned to Me
          </button>
        </div>
      </div>

      {/* Executive KPI Cards */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))", gap: "1rem", marginBottom: "2rem" }}>
        <div style={{ background: "#ffffff", padding: "1.35rem", borderRadius: "14px", border: "1px solid #e2e8f0", borderTop: "4px solid #0a2540" }}>
          <div style={{ fontSize: "0.78rem", fontWeight: 700, color: "#64748b", textTransform: "uppercase" }}>Total Appointments</div>
          <div style={{ fontSize: "1.9rem", fontWeight: 800, color: "#0a2540", marginTop: "0.25rem" }}>{bookings.length}</div>
        </div>
        <div style={{ background: "#ffffff", padding: "1.35rem", borderRadius: "14px", border: "1px solid #e2e8f0", borderTop: "4px solid #c8a96b" }}>
          <div style={{ fontSize: "0.78rem", fontWeight: 700, color: "#64748b", textTransform: "uppercase" }}>Active / Confirmed</div>
          <div style={{ fontSize: "1.9rem", fontWeight: 800, color: "#0a2540", marginTop: "0.25rem" }}>
            {bookings.filter((b) => (b.status || "Confirmed") === "Confirmed").length}
          </div>
        </div>
        <div style={{ background: "#ffffff", padding: "1.35rem", borderRadius: "14px", border: "1px solid #e2e8f0", borderTop: "4px solid #16a34a" }}>
          <div style={{ fontSize: "0.78rem", fontWeight: 700, color: "#64748b", textTransform: "uppercase" }}>Completed Sessions</div>
          <div style={{ fontSize: "1.9rem", fontWeight: 800, color: "#15803d", marginTop: "0.25rem" }}>
            {bookings.filter((b) => b.status === "Completed").length}
          </div>
        </div>
        <div style={{ background: "#ffffff", padding: "1.35rem", borderRadius: "14px", border: "1px solid #e2e8f0", borderTop: "4px solid #315e9b" }}>
          <div style={{ fontSize: "0.78rem", fontWeight: 700, color: "#64748b", textTransform: "uppercase" }}>Blocked Time Slots</div>
          <div style={{ fontSize: "1.9rem", fontWeight: 800, color: "#0a2540", marginTop: "0.25rem" }}>{blockedSlots.length}</div>
        </div>
      </div>

      {statusBanner && (
        <div
          style={{
            background: "#dcfce7",
            color: "#166534",
            border: "1px solid #86efac",
            padding: "0.85rem 1.1rem",
            borderRadius: "12px",
            marginBottom: "1.5rem",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            fontWeight: 600
          }}
        >
          <span>✓ {statusBanner}</span>
          <button type="button" onClick={() => setStatusBanner("")} style={{ background: "none", border: "none", cursor: "pointer", fontWeight: 800 }}>✕</button>
        </div>
      )}

      {/* TAB 1: CLIENT APPOINTMENTS & APPROVALS */}
      {activeTab === "bookings" && (
        <div style={{ background: "#ffffff", borderRadius: "16px", padding: "1.75rem", border: "1px solid #e2e8f0", boxShadow: "0 4px 20px rgba(15,23,42,0.04)" }}>
          <h2 style={{ fontSize: "1.25rem", color: "#0a2540", marginBottom: "0.35rem" }}>
            Scheduled Client Consultations &amp; Approvals
          </h2>
          <p style={{ color: "#64748b", fontSize: "0.88rem", marginBottom: "1.5rem" }}>
            Review client bookings, confirm or complete sessions, or release slots when cancelled.
          </p>

          {myBookings.length === 0 ? (
            <p style={{ color: "#64748b" }}>No appointments found under this view.</p>
          ) : (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(330px, 1fr))", gap: "1.1rem" }}>
              {myBookings.map((b) => {
                const st = b.status || "Confirmed";
                const badgeColors = getBookingStatusStyle(st);
                return (
                  <div
                    key={b.id}
                    style={{
                      border: "1px solid #e2e8f0",
                      borderRadius: "14px",
                      padding: "1.25rem",
                      background: "#fcfcfd",
                      display: "flex",
                      flexDirection: "column",
                      justifyContent: "space-between"
                    }}
                  >
                    <div>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "0.5rem", marginBottom: "0.65rem" }}>
                        <span style={{ fontSize: "0.78rem", fontWeight: 800, color: "#0a2540", background: "#f1f5f9", padding: "0.25rem 0.65rem", borderRadius: "6px" }}>
                          {b.booking_reference}
                        </span>
                        <span style={{ ...badgeColors, fontWeight: 700, fontSize: "0.74rem", padding: "0.24rem 0.7rem", borderRadius: "999px" }}>
                          {st.toUpperCase()}
                        </span>
                      </div>

                      <h3 style={{ fontSize: "1.05rem", color: "#0a2540", marginBottom: "0.5rem" }}>{b.category}</h3>
                      <div style={{ fontSize: "0.86rem", color: "#334155", lineHeight: 1.6 }}>
                        <div><strong>Client:</strong> {b.client_name} ({b.client_phone})</div>
                        <div><strong>Email:</strong> {b.client_email}</div>
                        <div><strong>Assigned Advisor:</strong> {b.advisor_name || "Lead Consultant"}</div>
                        <div><strong>Date &amp; Time:</strong> {b.slot_date} • <strong>{b.slot_time}</strong></div>
                        <div><strong>Format:</strong> {b.meeting_format}</div>
                        {b.notes && (
                          <div style={{ marginTop: "0.5rem", padding: "0.55rem 0.75rem", background: "#f8fafc", borderRadius: "8px", borderLeft: "3px solid #c8a96b", fontSize: "0.82rem" }}>
                            <strong>Agenda:</strong> {b.notes}
                          </div>
                        )}
                      </div>
                    </div>

                    <div style={{ display: "flex", gap: "0.5rem", marginTop: "1.1rem", paddingTop: "0.85rem", borderTop: "1px solid #e2e8f0", flexWrap: "wrap" }}>
                      <button
                        type="button"
                        onClick={() => handleBookingStatusUpdate(b.id, "Confirmed")}
                        style={{ padding: "0.45rem 0.85rem", borderRadius: "8px", border: "1px solid #bfdbfe", background: "#eff6ff", color: "#1d4ed8", fontWeight: 700, fontSize: "0.8rem", cursor: "pointer" }}
                      >
                        Approve / Confirm
                      </button>
                      <button
                        type="button"
                        onClick={() => handleBookingStatusUpdate(b.id, "Completed")}
                        style={{ padding: "0.45rem 0.85rem", borderRadius: "8px", border: "none", background: "#0a2540", color: "#ffffff", fontWeight: 700, fontSize: "0.8rem", cursor: "pointer" }}
                      >
                        Mark Completed
                      </button>
                      <button
                        type="button"
                        onClick={() => handleBookingStatusUpdate(b.id, "Cancelled")}
                        style={{ padding: "0.45rem 0.85rem", borderRadius: "8px", border: "1px solid #fecaca", background: "#fef2f2", color: "#b91c1c", fontWeight: 700, fontSize: "0.8rem", cursor: "pointer" }}
                      >
                        Cancel Slot
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: AVAILABILITY & BLOCKED SLOTS */}
      {activeTab === "availability" && (
        <div style={{ background: "#ffffff", borderRadius: "16px", padding: "1.75rem", border: "1px solid #e2e8f0" }}>
          <h2 style={{ fontSize: "1.25rem", color: "#0a2540", marginBottom: "0.35rem" }}>
            Consultant Availability &amp; Time-Slot Control
          </h2>
          <p style={{ color: "#64748b", fontSize: "0.88rem", marginBottom: "1.25rem" }}>
            Block specific dates or time windows when you are in court, at the CAC registry, or unavailable.
          </p>

          <form onSubmit={handleBlockSlot} style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))", gap: "0.9rem", alignItems: "end", marginBottom: "1.5rem" }}>
            <div>
              <label className="form-label">Consultant / Scope</label>
              <input type="text" value={blockAdvisor} onChange={(e) => setBlockAdvisor(e.target.value)} className="form-input" />
            </div>
            <div>
              <label className="form-label">Date</label>
              <select value={blockDate} onChange={(e) => setBlockDate(e.target.value)} className="form-input">
                {UPCOMING_DATES.map((d) => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="form-label">Time Window</label>
              <select value={blockTime} onChange={(e) => setBlockTime(e.target.value)} className="form-input">
                <option value="Full Day">Full Day</option>
                {STANDARD_TIME_SLOTS.map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="form-label">Reason</label>
              <input type="text" value={blockReason} onChange={(e) => setBlockReason(e.target.value)} className="form-input" />
            </div>
            <button type="submit" className="btn-primary" style={{ padding: "0.78rem" }}>
              Block Time Slot
            </button>
          </form>

          <div style={{ display: "flex", flexWrap: "wrap", gap: "0.75rem" }}>
            {blockedSlots.length === 0 ? (
              <p style={{ color: "#64748b", fontSize: "0.9rem" }}>All standard time slots are currently open for booking.</p>
            ) : (
              blockedSlots.map((sl) => (
                <div
                  key={sl.id}
                  style={{
                    background: "#fef2f2",
                    border: "1px solid #fecaca",
                    borderRadius: "10px",
                    padding: "0.6rem 0.9rem",
                    fontSize: "0.84rem",
                    display: "flex",
                    alignItems: "center",
                    gap: "0.75rem"
                  }}
                >
                  <span>
                    <strong>{sl.slot_date}</strong> • {sl.slot_time} ({sl.advisor_name}) — <em>{sl.reason}</em>
                  </span>
                  <button
                    type="button"
                    onClick={() => handleUnblockSlot(sl.id)}
                    style={{ background: "#ffffff", border: "1px solid #cbd5e1", borderRadius: "6px", padding: "0.25rem 0.6rem", fontWeight: 700, cursor: "pointer" }}
                  >
                    Re-open
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* TAB 3: CLIENT COMPLIANCE VERIFICATION */}
      {activeTab === "compliance" && (
        <div style={{ background: "#ffffff", borderRadius: "16px", padding: "1.75rem", border: "1px solid #e2e8f0" }}>
          <h2 style={{ fontSize: "1.25rem", color: "#0a2540", marginBottom: "1rem" }}>
            Client Statutory Compliance Verification Queue
          </h2>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(310px, 1fr))", gap: "1rem" }}>
            {complianceList.map((rec) => {
              const colors = getBadgeStyle(rec.status);
              return (
                <div key={rec.id} style={{ border: "1px solid #e2e8f0", borderRadius: "12px", padding: "1.15rem" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.5rem" }}>
                    <span style={{ background: colors.bgColor, color: colors.badgeColor, fontWeight: 700, fontSize: "0.76rem", padding: "0.25rem 0.65rem", borderRadius: "20px" }}>
                      {rec.status}
                    </span>
                    <small style={{ color: "#64748b", fontWeight: 600 }}>{rec.verification_state}</small>
                  </div>
                  <h3 style={{ fontSize: "1.02rem", color: "#0a2540" }}>{rec.obligation}</h3>
                  <p style={{ fontSize: "0.85rem", color: "#475569", margin: "0.35rem 0 0.9rem" }}>
                    Client: <strong>{rec.client_name}</strong> ({rec.client_email})
                  </p>
                  <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
                    <button className="btn-primary" style={{ padding: "0.42rem 0.8rem", fontSize: "0.8rem" }} onClick={() => handleVerifyStatus(rec.id, "Green - Current", "Verified current by QCS Consultant.")}>
                      Verify Green
                    </button>
                    <button className="btn-outline" style={{ padding: "0.42rem 0.8rem", fontSize: "0.8rem" }} onClick={() => handleVerifyStatus(rec.id, "Yellow - Review due", "Renewal approaching.")}>
                      Set Yellow
                    </button>
                    <button className="btn-outline" style={{ padding: "0.42rem 0.8rem", fontSize: "0.8rem", borderColor: "#dc2626", color: "#b91c1c" }} onClick={() => handleVerifyStatus(rec.id, "Red - Attention required", "Urgent filing required.")}>
                      Set Red
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 4: ENQUIRIES */}
      {activeTab === "inquiries" && (
        <div style={{ background: "#ffffff", borderRadius: "16px", padding: "1.75rem", border: "1px solid #e2e8f0" }}>
          <h2 style={{ fontSize: "1.25rem", color: "#0a2540", marginBottom: "1rem" }}>Client Enquiries &amp; Support Inbox</h2>
          {inquiries.length === 0 ? (
            <p style={{ color: "#64748b" }}>No incoming messages yet.</p>
          ) : (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: "1rem" }}>
              {inquiries.map((inq) => (
                <div key={inq.id} style={{ border: "1px solid #e2e8f0", borderRadius: "12px", padding: "1.1rem" }}>
                  <span className="badge">{(inq.inquiry_type || "general").toUpperCase()}</span>
                  <h3 style={{ marginTop: "0.45rem", fontSize: "1rem" }}>{inq.subject}</h3>
                  <p style={{ fontSize: "0.84rem", color: "#64748b" }}>From: {inq.full_name} ({inq.email})</p>
                  <p style={{ fontSize: "0.88rem", marginTop: "0.45rem", color: "#334155" }}>{inq.message}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </ExecutiveWorkspaceShell>
  );
}

// ============================================================================
// 3. LUXURY EXECUTIVE ADMIN COMMAND CENTER
// ============================================================================
export function AdminDashboard() {
  const savedUser = JSON.parse(localStorage.getItem("cb_user") || "{}");
  const [activeTab, setActiveTab] = useState("bookings");
  const [users, setUsers] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [requests, setRequests] = useState([]);
  const [complianceList, setComplianceList] = useState([]);
  const [inquiries, setInquiries] = useState([]);
  const [statusBanner, setStatusBanner] = useState("");
  const [errorBanner, setErrorBanner] = useState("");

  // Provision Consultant / Staff Account Form State
  const [staffFullName, setStaffFullName] = useState("");
  const [staffEmail, setStaffEmail] = useState("");
  const [staffPhone, setStaffPhone] = useState("");
  const [staffRole, setStaffRole] = useState("consultant");
  const [staffPassword, setStaffPassword] = useState("");
  const [creatingStaff, setCreatingStaff] = useState(false);

  const loadExecutiveOverview = async () => {
    try {
      const [usersRes, bookRes, reqRes, compRes, inqRes] = await Promise.all([
        fetch(`${API_BASE_URL}/admin/users`, { headers: getAuthHeaders() }),
        fetch(`${API_BASE_URL}/consultations`, { headers: getAuthHeaders() }),
        fetch(`${API_BASE_URL}/service-requests`, { headers: getAuthHeaders() }),
        fetch(`${API_BASE_URL}/compliance`, { headers: getAuthHeaders() }),
        fetch(`${API_BASE_URL}/inquiries`, { headers: getAuthHeaders() })
      ]);

      if (usersRes.ok) setUsers(await usersRes.json());
      if (bookRes.ok) setBookings(await bookRes.json());
      if (reqRes.ok) setRequests(await reqRes.json());
      if (compRes.ok) setComplianceList(await compRes.json());
      if (inqRes.ok) setInquiries(await inqRes.json());
    } catch (err) {
      console.error("Failed to load executive overview:", err);
    }
  };

  useEffect(() => {
    loadExecutiveOverview();
  }, []);

  const handleCreateConsultantAccount = async (e) => {
    e.preventDefault();
    setErrorBanner("");
    setStatusBanner("");
    setCreatingStaff(true);

    try {
      const res = await fetch(`${API_BASE_URL}/admin/staff`, {
        method: "POST",
        headers: getAuthHeaders(),
        body: JSON.stringify({
          fullName: staffFullName,
          email: staffEmail,
          phone: staffPhone,
          role: staffRole,
          password: staffPassword
        })
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorBanner(data.message || "Could not create staff account.");
      } else {
        setStatusBanner(data.message);
        setStaffFullName("");
        setStaffEmail("");
        setStaffPhone("");
        setStaffPassword("");
        await loadExecutiveOverview();
      }
    } catch {
      setErrorBanner("Network error creating consultant account.");
    } finally {
      setCreatingStaff(false);
    }
  };

  const handleAdminBookingStatus = async (bookingId, newStatus) => {
    try {
      const res = await fetch(`${API_BASE_URL}/consultations/${bookingId}/status`, {
        method: "PATCH",
        headers: getAuthHeaders(),
        body: JSON.stringify({ status: newStatus })
      });
      if (res.ok) {
        setStatusBanner(`Booking status updated to ${newStatus}.`);
        await loadExecutiveOverview();
      }
    } catch {
      setStatusBanner("Could not update booking status.");
    }
  };

  const staffUsers = users.filter((u) => u.role === "admin" || u.role === "consultant");
  const clientUsers = users.filter((u) => u.role === "client");
  const privatePortalLink = `${window.location.origin}/admin-login`;

  const navItems = [
    { id: "bookings", label: "All Consultations", count: bookings.length },
    { id: "staff", label: "Consultants & Admins", count: staffUsers.length },
    { id: "clients", label: "Client Directory", count: clientUsers.length },
    { id: "operations", label: "Filings & Compliance", count: requests.length + complianceList.length },
    { id: "inquiries", label: "Support Inbox", count: inquiries.length }
  ];

  return (
    <ExecutiveWorkspaceShell
      roleBadge="Executive Governance"
      portalTitle="QCS Control Centre"
      userName={savedUser.fullName || "Principal Administrator"}
      userEmail={savedUser.email || "admin@queencorporate.ng"}
      navItems={navItems}
      activeTab={activeTab}
      setActiveTab={setActiveTab}
    >
      {/* Top Executive Header & Private Staff Portal Link */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", flexWrap: "wrap", gap: "1rem", marginBottom: "1.75rem" }}>
        <div>
          <div style={{ fontSize: "0.76rem", fontWeight: 800, letterSpacing: "0.08em", color: "#b48a3e", textTransform: "uppercase" }}>
            Queen Corporate Services Ltd • Executive Oversight
          </div>
          <h1 style={{ fontSize: "1.85rem", color: "#0a2540", marginTop: "0.2rem" }}>
            Firm-Wide Operations &amp; Advisory Control Centre
          </h1>
          <p style={{ color: "#64748b", fontSize: "0.92rem" }}>
            Provision consultant accounts, oversee client bookings, and monitor statutory compliance across the practice.
          </p>
        </div>
        <div style={{ display: "flex", gap: "0.65rem", flexWrap: "wrap" }}>
          <button
            type="button"
            onClick={() => {
              navigator.clipboard?.writeText(privatePortalLink);
              setStatusBanner(`Private Staff Login Link copied: ${privatePortalLink}`);
            }}
            className="btn-outline"
            style={{ padding: "0.6rem 1rem", fontSize: "0.84rem" }}
          >
            Copy Staff Login Link (/admin-login)
          </button>
          <Link to="/consultant-dashboard" className="btn-primary" style={{ padding: "0.6rem 1rem", fontSize: "0.84rem" }}>
            Open Advisory Desk →
          </Link>
        </div>
      </div>

      {/* Executive KPI Cards */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))", gap: "1rem", marginBottom: "2rem" }}>
        <div style={{ background: "#ffffff", padding: "1.35rem", borderRadius: "14px", border: "1px solid #e2e8f0", borderTop: "4px solid #0a2540" }}>
          <div style={{ fontSize: "0.78rem", fontWeight: 700, color: "#64748b", textTransform: "uppercase" }}>Total Consultations</div>
          <div style={{ fontSize: "1.9rem", fontWeight: 800, color: "#0a2540", marginTop: "0.25rem" }}>{bookings.length}</div>
        </div>
        <div style={{ background: "#ffffff", padding: "1.35rem", borderRadius: "14px", border: "1px solid #e2e8f0", borderTop: "4px solid #c8a96b" }}>
          <div style={{ fontSize: "0.78rem", fontWeight: 700, color: "#64748b", textTransform: "uppercase" }}>Consultants &amp; Admins</div>
          <div style={{ fontSize: "1.9rem", fontWeight: 800, color: "#0a2540", marginTop: "0.25rem" }}>{staffUsers.length}</div>
        </div>
        <div style={{ background: "#ffffff", padding: "1.35rem", borderRadius: "14px", border: "1px solid #e2e8f0", borderTop: "4px solid #315e9b" }}>
          <div style={{ fontSize: "0.78rem", fontWeight: 700, color: "#64748b", textTransform: "uppercase" }}>Registered Clients</div>
          <div style={{ fontSize: "1.9rem", fontWeight: 800, color: "#0a2540", marginTop: "0.25rem" }}>{clientUsers.length}</div>
        </div>
        <div style={{ background: "#ffffff", padding: "1.35rem", borderRadius: "14px", border: "1px solid #e2e8f0", borderTop: "4px solid #16a34a" }}>
          <div style={{ fontSize: "0.78rem", fontWeight: 700, color: "#64748b", textTransform: "uppercase" }}>Filings &amp; Enquiries</div>
          <div style={{ fontSize: "1.9rem", fontWeight: 800, color: "#15803d", marginTop: "0.25rem" }}>{requests.length + inquiries.length}</div>
        </div>
      </div>

      {statusBanner && (
        <div
          style={{
            background: "#dcfce7",
            color: "#166534",
            border: "1px solid #86efac",
            padding: "0.85rem 1.1rem",
            borderRadius: "12px",
            marginBottom: "1.5rem",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            fontWeight: 600
          }}
        >
          <span>✓ {statusBanner}</span>
          <button type="button" onClick={() => setStatusBanner("")} style={{ background: "none", border: "none", cursor: "pointer", fontWeight: 800 }}>✕</button>
        </div>
      )}

      {errorBanner && (
        <div
          style={{
            background: "#fef2f2",
            color: "#b91c1c",
            border: "1px solid #fecaca",
            padding: "0.85rem 1.1rem",
            borderRadius: "12px",
            marginBottom: "1.5rem",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            fontWeight: 600
          }}
        >
          <span>⚠️ {errorBanner}</span>
          <button type="button" onClick={() => setErrorBanner("")} style={{ background: "none", border: "none", cursor: "pointer", fontWeight: 800 }}>✕</button>
        </div>
      )}

      {/* TAB 1: ALL CONSULTATIONS */}
      {activeTab === "bookings" && (
        <div style={{ background: "#ffffff", borderRadius: "16px", padding: "1.75rem", border: "1px solid #e2e8f0" }}>
          <h2 style={{ fontSize: "1.25rem", color: "#0a2540", marginBottom: "1rem" }}>All Scheduled Consultations</h2>
          {bookings.length === 0 ? (
            <p style={{ color: "#64748b" }}>No consultations booked yet.</p>
          ) : (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(330px, 1fr))", gap: "1.1rem" }}>
              {bookings.map((b) => {
                const st = b.status || "Confirmed";
                const badgeColors = getBookingStatusStyle(st);
                return (
                  <div key={b.id} style={{ border: "1px solid #e2e8f0", borderRadius: "14px", padding: "1.25rem", background: "#fcfcfd" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.6rem" }}>
                      <span style={{ fontSize: "0.78rem", fontWeight: 800, color: "#0a2540", background: "#f1f5f9", padding: "0.25rem 0.65rem", borderRadius: "6px" }}>
                        {b.booking_reference}
                      </span>
                      <span style={{ ...badgeColors, fontWeight: 700, fontSize: "0.74rem", padding: "0.24rem 0.7rem", borderRadius: "999px" }}>
                        {st.toUpperCase()}
                      </span>
                    </div>
                    <h3 style={{ fontSize: "1.05rem", color: "#0a2540" }}>{b.category}</h3>
                    <div style={{ fontSize: "0.86rem", color: "#334155", lineHeight: 1.6, marginTop: "0.4rem" }}>
                      <div><strong>Client:</strong> {b.client_name} ({b.client_phone})</div>
                      <div><strong>Advisor:</strong> {b.advisor_name || "Lead Consultant"}</div>
                      <div><strong>Schedule:</strong> {b.slot_date} at {b.slot_time}</div>
                    </div>
                    <div style={{ display: "flex", gap: "0.5rem", marginTop: "1rem", paddingTop: "0.8rem", borderTop: "1px solid #e2e8f0", flexWrap: "wrap" }}>
                      <button
                        type="button"
                        onClick={() => handleAdminBookingStatus(b.id, "Confirmed")}
                        style={{ padding: "0.42rem 0.8rem", borderRadius: "8px", border: "1px solid #bfdbfe", background: "#eff6ff", color: "#1d4ed8", fontWeight: 700, fontSize: "0.8rem", cursor: "pointer" }}
                      >
                        Approve
                      </button>
                      <button
                        type="button"
                        onClick={() => handleAdminBookingStatus(b.id, "Completed")}
                        style={{ padding: "0.42rem 0.8rem", borderRadius: "8px", border: "none", background: "#0a2540", color: "#ffffff", fontWeight: 700, fontSize: "0.8rem", cursor: "pointer" }}
                      >
                        Complete
                      </button>
                      <button
                        type="button"
                        onClick={() => handleAdminBookingStatus(b.id, "Cancelled")}
                        style={{ padding: "0.42rem 0.8rem", borderRadius: "8px", border: "1px solid #fecaca", background: "#fef2f2", color: "#b91c1c", fontWeight: 700, fontSize: "0.8rem", cursor: "pointer" }}
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: PROVISION CONSULTANT & ADMIN ACCOUNTS */}
      {activeTab === "staff" && (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(360px, 1fr))", gap: "1.5rem", alignItems: "start" }}>
          <div style={{ background: "#ffffff", borderRadius: "16px", padding: "1.75rem", border: "1px solid #e2e8f0", borderTop: "4px solid #c8a96b" }}>
            <span style={{ fontSize: "0.74rem", fontWeight: 800, color: "#b48a3e", letterSpacing: "0.08em", textTransform: "uppercase" }}>
              Staff Onboarding
            </span>
            <h2 style={{ fontSize: "1.25rem", color: "#0a2540", marginTop: "0.2rem", marginBottom: "0.35rem" }}>
              Create Consultant or Admin Account
            </h2>
            <p style={{ color: "#64748b", fontSize: "0.86rem", marginBottom: "1.25rem" }}>
              Provisioned consultants sign in through the private gateway (<strong>/admin-login</strong>) to view their assigned clients and approve appointments.
            </p>

            <form onSubmit={handleCreateConsultantAccount} style={{ display: "flex", flexDirection: "column", gap: "0.95rem" }}>
              <div>
                <label className="form-label">Consultant / Staff Full Name *</label>
                <input
                  type="text"
                  required
                  value={staffFullName}
                  onChange={(e) => setStaffFullName(e.target.value)}
                  placeholder="e.g., Barr. Chukwuma Nwosu, LL.M"
                  className="form-input"
                />
              </div>
              <div>
                <label className="form-label">Work Email Address *</label>
                <input
                  type="email"
                  required
                  value={staffEmail}
                  onChange={(e) => setStaffEmail(e.target.value)}
                  placeholder="chukwuma@queencorporate.ng"
                  className="form-input"
                />
              </div>
              <div>
                <label className="form-label">Phone / WhatsApp Number</label>
                <input
                  type="tel"
                  value={staffPhone}
                  onChange={(e) => setStaffPhone(e.target.value)}
                  placeholder="+234 800 000 0000"
                  className="form-input"
                />
              </div>
              <div>
                <label className="form-label">Portal Access Role *</label>
                <select value={staffRole} onChange={(e) => setStaffRole(e.target.value)} className="form-input">
                  <option value="consultant">Lead Consultant (Advisory &amp; Approvals Desk)</option>
                  <option value="admin">Executive Administrator (Full Control Centre)</option>
                </select>
              </div>
              <div>
                <label className="form-label">Temporary Login Password *</label>
                <input
                  type="text"
                  required
                  minLength={6}
                  value={staffPassword}
                  onChange={(e) => setStaffPassword(e.target.value)}
                  placeholder="Minimum 6 characters"
                  className="form-input"
                />
              </div>
              <button type="submit" disabled={creatingStaff} className="btn-primary" style={{ padding: "0.85rem", marginTop: "0.25rem" }}>
                {creatingStaff ? "Creating Account..." : "Create Account & Enable Portal Access"}
              </button>
            </form>
          </div>

          <div style={{ background: "#ffffff", borderRadius: "16px", padding: "1.75rem", border: "1px solid #e2e8f0" }}>
            <h2 style={{ fontSize: "1.25rem", color: "#0a2540", marginBottom: "0.35rem" }}>
              Authorized Consultants &amp; Administrators ({staffUsers.length})
            </h2>
            <p style={{ color: "#64748b", fontSize: "0.86rem", marginBottom: "1.25rem" }}>
              All staff listed below access their backend workspace via <strong>{privatePortalLink}</strong>.
            </p>
            <div style={{ display: "flex", flexDirection: "column", gap: "0.85rem" }}>
              {staffUsers.map((st) => (
                <div key={st.id} style={{ padding: "1rem", borderRadius: "12px", border: "1px solid #e2e8f0", background: "#f8fafc" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <strong style={{ color: "#0a2540", fontSize: "0.98rem" }}>{st.full_name}</strong>
                    <span
                      style={{
                        background: st.role === "admin" ? "#0a2540" : "#fef3c7",
                        color: st.role === "admin" ? "#c8a96b" : "#92400e",
                        fontSize: "0.74rem",
                        fontWeight: 800,
                        padding: "0.22rem 0.65rem",
                        borderRadius: "999px"
                      }}
                    >
                      {st.role === "admin" ? "EXECUTIVE ADMIN" : "LEAD CONSULTANT"}
                    </span>
                  </div>
                  <div style={{ fontSize: "0.84rem", color: "#475569", marginTop: "0.3rem" }}>
                    {st.email} {st.phone ? `• ${st.phone}` : ""}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: CLIENT DIRECTORY */}
      {activeTab === "clients" && (
        <div style={{ background: "#ffffff", borderRadius: "16px", padding: "1.75rem", border: "1px solid #e2e8f0" }}>
          <h2 style={{ fontSize: "1.25rem", color: "#0a2540", marginBottom: "1rem" }}>Registered Client Accounts ({clientUsers.length})</h2>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: "1rem" }}>
            {clientUsers.map((u) => (
              <div key={u.id} style={{ border: "1px solid #e2e8f0", borderRadius: "12px", padding: "1.1rem" }}>
                <span className="badge">CLIENT</span>
                <h3 style={{ marginTop: "0.4rem", fontSize: "1rem" }}>{u.full_name}</h3>
                <p style={{ fontSize: "0.85rem", color: "#475569" }}>{u.email}</p>
                <p style={{ fontSize: "0.84rem", color: "#64748b" }}>{u.phone || "No phone on file"}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: FILINGS & COMPLIANCE */}
      {activeTab === "operations" && (
        <div style={{ background: "#ffffff", borderRadius: "16px", padding: "1.75rem", border: "1px solid #e2e8f0" }}>
          <h2 style={{ fontSize: "1.25rem", color: "#0a2540", marginBottom: "1rem" }}>Service Requests &amp; Compliance Records</h2>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: "1rem" }}>
            {requests.map((req) => (
              <div key={`req-${req.id}`} style={{ border: "1px solid #e2e8f0", borderRadius: "12px", padding: "1.1rem" }}>
                <span className="badge">FILING • {req.status}</span>
                <h3 style={{ marginTop: "0.4rem", fontSize: "1rem" }}>{req.service_title}</h3>
                <p style={{ fontSize: "0.85rem", color: "#475569" }}>Client: {req.client_name}</p>
                <p style={{ fontSize: "0.84rem", color: "#334155", marginTop: "0.3rem" }}>{req.latest_update}</p>
              </div>
            ))}
            {complianceList.map((rec) => (
              <div key={`comp-${rec.id}`} style={{ border: "1px solid #e2e8f0", borderRadius: "12px", padding: "1.1rem" }}>
                <span className="badge">{rec.status}</span>
                <h3 style={{ marginTop: "0.4rem", fontSize: "1rem" }}>{rec.obligation}</h3>
                <p style={{ fontSize: "0.85rem", color: "#475569" }}>Client: {rec.client_name}</p>
                <p style={{ fontSize: "0.84rem", color: "#64748b" }}>{rec.verification_state}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 5: SUPPORT INBOX */}
      {activeTab === "inquiries" && (
        <div style={{ background: "#ffffff", borderRadius: "16px", padding: "1.75rem", border: "1px solid #e2e8f0" }}>
          <h2 style={{ fontSize: "1.25rem", color: "#0a2540", marginBottom: "1rem" }}>Support &amp; Contact Inbox</h2>
          {inquiries.length === 0 ? (
            <p style={{ color: "#64748b" }}>No contact or support messages yet.</p>
          ) : (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: "1rem" }}>
              {inquiries.map((inq) => (
                <div key={inq.id} style={{ border: "1px solid #e2e8f0", borderRadius: "12px", padding: "1.1rem" }}>
                  <span className="badge">{(inq.inquiry_type || "contact").toUpperCase()}</span>
                  <h3 style={{ marginTop: "0.4rem", fontSize: "1rem" }}>{inq.subject}</h3>
                  <p style={{ fontSize: "0.84rem", color: "#64748b" }}>From: {inq.full_name} ({inq.email})</p>
                  <p style={{ fontSize: "0.88rem", marginTop: "0.4rem" }}>{inq.message}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </ExecutiveWorkspaceShell>
  );
}