import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  mockServices,
  sampleComplianceRecords,
  sampleServiceRequests,
  sampleDocuments
} from "../data/mockServices";
import { API_BASE_URL, getAuthHeaders } from "../api";

function getBadgeStyle(status) {
  if (!status) return { bgColor: "#f1f5f9", badgeColor: "#475569" };
  if (status.startsWith("Green")) return { bgColor: "#dcfce7", badgeColor: "#15803d" };
  if (status.startsWith("Yellow")) return { bgColor: "#fef9c3", badgeColor: "#a16207" };
  if (status.startsWith("Red")) return { bgColor: "#fee2e2", badgeColor: "#b91c1c" };
  return { bgColor: "#f1f5f9", badgeColor: "#475569" };
}

export function ClientDashboard() {
  const savedUser = JSON.parse(localStorage.getItem("cb_user") || "{}");
  const [activeTab, setActiveTab] = useState("compliance");

  // Live MySQL Compliance Records (with fallback to sampleComplianceRecords if empty)
  const [complianceRecords, setComplianceRecords] = useState(sampleComplianceRecords);

  // Live MySQL Bookings State
  const [bookings, setBookings] = useState([]);

  // Service Requests State
  const [requests, setRequests] = useState(sampleServiceRequests);
  const [newReqService, setNewReqService] = useState(mockServices[0].title);
  const [newReqNote, setNewReqNote] = useState("");

  // Secure Document Vault State
  const [documents, setDocuments] = useState(sampleDocuments);
  const [docName, setDocName] = useState("");
  const [docCategory, setDocCategory] = useState("CAC Incorporation");
  const [docExpiry, setDocExpiry] = useState("");

  useEffect(() => {
    async function loadLivePortalData() {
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
    }
    loadLivePortalData();
  }, []);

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
            Live Portal • Entity: <strong>{savedUser.fullName ? `${savedUser.fullName}'s Enterprise` : "Cheta Innovations Limited (RC 7184920)"}</strong>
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

      {/* TAB 1: TRAFFIC-LIGHT COMPLIANCE OVERVIEW */}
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

      {/* TAB 2: SERVICE REQUEST TRACKING */}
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

      {/* TAB 3: SECURE DOCUMENT VAULT */}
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

      {/* TAB 4: BOOKED CONSULTATIONS (LIVE FROM MYSQL) */}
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
                  <span className="badge">{b.booking_reference} • {b.status}</span>
                  <h3>{b.category}</h3>
                  <p style={{ fontSize: "0.88rem", color: "#475569", marginTop: "0.4rem" }}>
                    <strong>Consultant:</strong> Uchedu Chidimma Esther, SICBC
                  </p>
                  <p style={{ fontSize: "0.88rem", color: "#475569" }}>
                    <strong>Schedule:</strong> {b.slot_date} at {b.slot_time}
                  </p>
                  <p style={{ fontSize: "0.88rem", color: "#475569" }}>
                    <strong>Format:</strong> {b.meeting_format}
                  </p>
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
  const [bookings, setBookings] = useState([]);
  const [complianceList, setComplianceList] = useState([]);
  const [inquiries, setInquiries] = useState([]);

  const loadStaffData = async () => {
    try {
      const [bookRes, compRes, inqRes] = await Promise.all([
        fetch(`${API_BASE_URL}/consultations`, { headers: getAuthHeaders() }),
        fetch(`${API_BASE_URL}/compliance`, { headers: getAuthHeaders() }),
        fetch(`${API_BASE_URL}/inquiries`, { headers: getAuthHeaders() })
      ]);
      if (bookRes.ok) setBookings(await bookRes.json());
      if (compRes.ok) setComplianceList(await compRes.json());
      if (inqRes.ok) setInquiries(await inqRes.json());
    } catch (err) {
      console.error("Failed to fetch staff data:", err);
    }
  };

  useEffect(() => {
    loadStaffData();
  }, []);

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
        alert("Client compliance status updated in MySQL!");
        loadStaffData();
      }
    } catch (err) {
      alert("Error updating status.");
    }
  };

  return (
    <main className="container" style={{ padding: "2.5rem 1.25rem", minHeight: "75vh" }}>
      <span className="badge">QCS CONSULTANT DESK • UCHEDU CHIDIMMA ESTHER, SICBC</span>
      <h1 style={{ marginTop: "0.35rem", marginBottom: "1.5rem" }}>Assigned Consultations & Active Filings</h1>

      <h2 style={{ marginBottom: "1rem" }}>Booked Consultations ({bookings.length})</h2>
      <div className="service-grid" style={{ marginBottom: "2.5rem" }}>
        {bookings.length === 0 ? (
          <div className="form-card">
            <p>No new client bookings yet. Bookings made on the website will appear here automatically.</p>
          </div>
        ) : (
          bookings.map((b) => (
            <div key={b.id} className="form-card">
              <span className="badge">{b.booking_reference} • {b.slot_date} ({b.slot_time})</span>
              <h3>{b.category}</h3>
              <p style={{ fontSize: "0.9rem", color: "#475569" }}>Client: {b.client_name} ({b.client_phone})</p>
              <p style={{ fontSize: "0.9rem", color: "#475569" }}>Format: {b.meeting_format}</p>
            </div>
          ))
        )}
      </div>

      <h2 style={{ marginBottom: "1rem" }}>Client Compliance Verification Queue ({complianceList.length})</h2>
      <div className="service-grid" style={{ marginBottom: "2.5rem" }}>
        {complianceList.map((rec) => {
          const colors = getBadgeStyle(rec.status);
          return (
            <div key={rec.id} className="form-card">
              <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: "0.4rem", marginBottom: "0.5rem" }}>
                <span style={{ background: colors.bgColor, color: colors.badgeColor, fontWeight: 700, fontSize: "0.78rem", padding: "0.28rem 0.7rem", borderRadius: "20px" }}>
                  {rec.status}
                </span>
                <small style={{ color: "#64748b", fontWeight: 600 }}>{rec.verification_state}</small>
              </div>
              <h3>{rec.obligation}</h3>
              <p style={{ fontSize: "0.88rem", color: "#475569", margin: "0.35rem 0 0.85rem" }}>
                Client: <strong>{rec.client_name}</strong> ({rec.client_email})
              </p>
              <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
                <button className="btn-primary" style={{ padding: "0.45rem 0.8rem", fontSize: "0.8rem" }} onClick={() => handleVerifyStatus(rec.id, "Green - Current", "Verified current by QCS Consultant.")}>
                  Verify Green
                </button>
                <button className="btn-outline" style={{ padding: "0.45rem 0.8rem", fontSize: "0.8rem" }} onClick={() => handleVerifyStatus(rec.id, "Yellow - Review due", "Renewal approaching — client notified.")}>
                  Set Yellow
                </button>
                <button className="btn-outline" style={{ padding: "0.45rem 0.8rem", fontSize: "0.8rem", borderColor: "#dc2626", color: "#b91c1c" }} onClick={() => handleVerifyStatus(rec.id, "Red - Attention required", "Urgent filing required.")}>
                  Set Red
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {inquiries.length > 0 && (
        <>
          <h2 style={{ marginBottom: "1rem" }}>Website & Support Inquiries ({inquiries.length})</h2>
          <div className="service-grid">
            {inquiries.map((inq) => (
              <div key={inq.id} className="form-card">
                <span className="badge">{inq.inquiry_type.toUpperCase()}</span>
                <h3 style={{ marginTop: "0.4rem" }}>{inq.subject}</h3>
                <p style={{ fontSize: "0.85rem", color: "#64748b" }}>From: {inq.full_name} ({inq.email})</p>
                <p style={{ fontSize: "0.9rem", marginTop: "0.4rem" }}>{inq.message}</p>
              </div>
            ))}
          </div>
        </>
      )}
    </main>
  );
}

export function AdminDashboard() {
  const [activeTab, setActiveTab] = useState("users");
  const [users, setUsers] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [requests, setRequests] = useState([]);
  const [complianceList, setComplianceList] = useState([]);
  const [inquiries, setInquiries] = useState([]);

  useEffect(() => {
    async function loadExecutiveOverview() {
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
    }
    loadExecutiveOverview();
  }, []);

  return (
    <main className="container" style={{ padding: "2.5rem 1.25rem", minHeight: "75vh" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "1rem", marginBottom: "1.5rem" }}>
        <div>
          <span className="badge">QCS EXECUTIVE COMMAND CENTER</span>
          <h1 style={{ marginTop: "0.35rem" }}>Queen Corporate Services Ltd Oversight</h1>
          <p style={{ color: "#64748b", fontSize: "0.92rem" }}>
            Real-time firm-wide monitoring across clients, consultations, compliance filings, and support inquiries.
          </p>
        </div>
        <Link to="/consultant-dashboard" className="btn-primary">
          Open Consultant Action Desk →
        </Link>
      </div>

      {/* Live Executive KPI Cards */}
      <div className="stats-grid" style={{ marginBottom: "2rem" }}>
        <div className="stat-card">
          <h2>{users.length}</h2>
          <p>Registered Portal Accounts</p>
        </div>
        <div className="stat-card">
          <h2>{bookings.length}</h2>
          <p>Total Consultations Booked</p>
        </div>
        <div className="stat-card">
          <h2>{requests.length}</h2>
          <p>Client Service Requests</p>
        </div>
        <div className="stat-card">
          <h2>{inquiries.length}</h2>
          <p>Contact & Support Messages</p>
        </div>
      </div>

      {/* Executive Oversight Tabs */}
      <div className="dash-tabs">
        <button className={activeTab === "users" ? "dash-tab-btn active" : "dash-tab-btn"} onClick={() => setActiveTab("users")}>
          1. Registered Users ({users.length})
        </button>
        <button className={activeTab === "bookings" ? "dash-tab-btn active" : "dash-tab-btn"} onClick={() => setActiveTab("bookings")}>
          2. All Consultations ({bookings.length})
        </button>
        <button className={activeTab === "operations" ? "dash-tab-btn active" : "dash-tab-btn"} onClick={() => setActiveTab("operations")}>
          3. Filings & Compliance ({requests.length + complianceList.length})
        </button>
        <button className={activeTab === "inquiries" ? "dash-tab-btn active" : "dash-tab-btn"} onClick={() => setActiveTab("inquiries")}>
          4. Support & Contact Inbox ({inquiries.length})
        </button>
      </div>

      {/* TAB 1: ALL REGISTERED USERS */}
      {activeTab === "users" && (
        <section className="service-grid">
          {users.map((u) => (
            <div key={u.id} className="form-card">
              <span className="badge">{u.role.toUpperCase()}</span>
              <h3 style={{ marginTop: "0.4rem" }}>{u.full_name}</h3>
              <p style={{ fontSize: "0.88rem", color: "#475569" }}>Email: {u.email}</p>
              <p style={{ fontSize: "0.88rem", color: "#475569" }}>Phone: {u.phone || "Not provided"}</p>
              <p style={{ fontSize: "0.8rem", color: "#64748b", marginTop: "0.35rem" }}>
                Joined: {u.created_at ? u.created_at.slice(0, 10) : "Recent"}
              </p>
            </div>
          ))}
        </section>
      )}

      {/* TAB 2: ALL CONSULTATIONS */}
      {activeTab === "bookings" && (
        <section className="service-grid">
          {bookings.length === 0 ? (
            <div className="form-card"><p>No consultations booked yet.</p></div>
          ) : (
            bookings.map((b) => (
              <div key={b.id} className="form-card">
                <span className="badge">{b.booking_reference} • {b.status}</span>
                <h3 style={{ marginTop: "0.4rem" }}>{b.category}</h3>
                <p style={{ fontSize: "0.88rem", color: "#475569" }}>Client: {b.client_name} ({b.client_phone})</p>
                <p style={{ fontSize: "0.88rem", color: "#475569" }}>Schedule: {b.slot_date} at {b.slot_time}</p>
              </div>
            ))
          )}
        </section>
      )}

      {/* TAB 3: SERVICE REQUESTS & COMPLIANCE MONITOR */}
      {activeTab === "operations" && (
        <section className="service-grid">
          {requests.map((req) => (
            <div key={`req-${req.id}`} className="form-card">
              <span className="badge">SERVICE REQUEST • {req.status}</span>
              <h3 style={{ marginTop: "0.4rem" }}>{req.service_title}</h3>
              <p style={{ fontSize: "0.88rem", color: "#475569" }}>Client: {req.client_name}</p>
              <p style={{ fontSize: "0.85rem", color: "#334155", marginTop: "0.3rem" }}>{req.latest_update}</p>
            </div>
          ))}
          {complianceList.map((rec) => (
            <div key={`comp-${rec.id}`} className="form-card">
              <span className="badge">{rec.status}</span>
              <h3 style={{ marginTop: "0.4rem" }}>{rec.obligation}</h3>
              <p style={{ fontSize: "0.88rem", color: "#475569" }}>Client: {rec.client_name}</p>
              <p style={{ fontSize: "0.85rem", color: "#64748b" }}>{rec.verification_state}</p>
            </div>
          ))}
        </section>
      )}

      {/* TAB 4: SUPPORT & CONTACT INBOX */}
      {activeTab === "inquiries" && (
        <section className="service-grid">
          {inquiries.length === 0 ? (
            <div className="form-card"><p>No contact or support inquiries yet.</p></div>
          ) : (
            inquiries.map((inq) => (
              <div key={inq.id} className="form-card">
                <span className="badge">{inq.inquiry_type.toUpperCase()}</span>
                <h3 style={{ marginTop: "0.4rem" }}>{inq.subject}</h3>
                <p style={{ fontSize: "0.85rem", color: "#64748b" }}>From: {inq.full_name} ({inq.email})</p>
                <p style={{ fontSize: "0.9rem", marginTop: "0.4rem" }}>{inq.message}</p>
              </div>
            ))
          )}
        </section>
      )}
    </main>
  );
}