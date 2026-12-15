import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { REQUEST_STATUS_FLOW } from "../data/ashcombeData";
import { API_BASE_URL, getAuthHeaders } from "../api";
import {
  getSessionUser,
  clearSessionUser,
  formatReadableDate,
  logPlatformActivity,
  readFileAsDataUrl,
  saveVaultDocsLocally
} from "../utils/portalHelpers";
import DocumentPreviewModal from "../components/DocumentPreviewModal";

export default function ClientDashboard() {
  const navigate = useNavigate();
  const user = getSessionUser();

  useEffect(() => {
    if (!user) {
      navigate("/login");
    }
  }, [user, navigate]);

  const [requests, setRequests] = useState(() =>
    JSON.parse(localStorage.getItem("ashcombe_requests") || "[]")
  );
  const [consultations, setConsultations] = useState(() =>
    JSON.parse(localStorage.getItem("ashcombe_consultations") || "[]")
  );
  const [vaultDocs, setVaultDocs] = useState(() =>
    JSON.parse(localStorage.getItem("ashcombe_vault_docs") || "[]")
  );
  const [businesses, setBusinesses] = useState(() => {
    const savedBiz = JSON.parse(localStorage.getItem("ashcombe_businesses") || "null");
    if (savedBiz && savedBiz.length > 0) return savedBiz;
    if (!user) return [];
    const starter = [
      {
        id: "BIZ-1",
        ownerEmail: user.email,
        name: "Primary Venture Ltd",
        type: "LTD",
        rc: "RC 1984210",
        annualReturns: "Current (QCS Verified)",
        tin: "Verified",
        vat: "Applicable",
        tcc: "Current",
        scuml: "Not applicable"
      }
    ];
    localStorage.setItem("ashcombe_businesses", JSON.stringify(starter));
    return starter;
  });
  const [activeBizIndex, setActiveBizIndex] = useState(0);
  const [newBizName, setNewBizName] = useState("");
  const [newBizType, setNewBizType] = useState("LTD");
  const [newBizRc, setNewBizRc] = useState("");
  const [showAddBiz, setShowAddBiz] = useState(false);
  const [docCategory, setDocCategory] = useState("CAC Certificate / Status Report");
  const [uploadStatus, setUploadStatus] = useState("");
  const [uploadingDoc, setUploadingDoc] = useState(false);
  const [previewDoc, setPreviewDoc] = useState(null);
  const [loadingPreview, setLoadingPreview] = useState(false);

  const cleanUserEmail = (user?.email || "").trim().toLowerCase();

  useEffect(() => {
    if (!cleanUserEmail) return;

    const revokedClients = JSON.parse(localStorage.getItem("ashcombe_revoked_clients") || "[]");
    if (revokedClients.includes(cleanUserEmail)) {
      clearSessionUser();
      navigate("/login", {
        state: { revokedMessage: "Access Revoked: Your portal access has been revoked by the Administrator." }
      });
      return;
    }

    // Verify live session & revocation status with backend
    fetch(`${API_BASE_URL}/auth/me`, { headers: getAuthHeaders() })
      .then(async (res) => {
        if (res.status === 401) {
          clearSessionUser();
          navigate("/login", {
            state: { revokedMessage: "Your session expired. Please sign in again." }
          });
          return;
        }
        if (res.status === 403) {
          const data = await res.json().catch(() => ({}));
          if (data?.code === "ACCESS_REVOKED") {
            clearSessionUser();
            navigate("/login", {
              state: { revokedMessage: data.message || "Access Revoked: Your portal access has been revoked by the Administrator." }
            });
          }
        } else if (res.ok) {
          const me = await res.json();
          if (me?.revoked || me?.isActive === false) {
            clearSessionUser();
            navigate("/login", {
              state: { revokedMessage: "Access Revoked: Your portal access has been revoked by the Administrator." }
            });
          }
        }
      })
      .catch(() => {});

    // Pull live service requests from backend
    fetch(`${API_BASE_URL}/service-requests`, { headers: getAuthHeaders() })
      .then((res) => (res.ok ? res.json() : null))
      .then((rows) => {
        if (Array.isArray(rows) && rows.length > 0) {
          setRequests((prev) => {
            const mappedApi = rows.map((r) => ({
              id: r.reference_number || `REQ-${r.id}`,
              dbId: r.id,
              serviceTitle: r.service_title,
              status: r.status || "Request submitted",
              clientUpdateNote: r.client_action || r.latest_update || "",
              createdAt: r.created_at ? new Date(r.created_at).toLocaleDateString("en-NG", { dateStyle: "medium" }) : "Recently",
              assignedStaff: "QCS Desk"
            }));
            const localOnly = prev.filter((p) => !mappedApi.some((a) => a.id === p.id));
            return [...mappedApi, ...localOnly];
          });
        }
      })
      .catch(() => {});

    // Pull live consultations from backend
    fetch(`${API_BASE_URL}/consultations`, { headers: getAuthHeaders() })
      .then((res) => (res.ok ? res.json() : null))
      .then((rows) => {
        if (Array.isArray(rows) && rows.length > 0) {
          const mapped = rows.map((r) => ({
            id: r.booking_reference || `CONS-${r.id}`,
            dbId: r.id,
            category: r.category,
            assignedConsultant: r.advisor_name || "QCS Senior Advisor",
            bookingDate: r.slot_date,
            timeSlot: r.slot_time,
            format: r.meeting_format,
            status: r.status || "Confirmed"
          }));
          setConsultations(mapped);
        }
      })
      .catch(() => {});

    // Pull live documents from backend
    fetch(`${API_BASE_URL}/documents`, { headers: getAuthHeaders() })
      .then((res) => (res.ok ? res.json() : null))
      .then((docs) => {
        if (Array.isArray(docs) && docs.length > 0) {
          setVaultDocs((prev) => {
            const mappedApiDocs = docs.map((d) => {
              const existingLocal = prev.find((p) => p.dbId === d.id || (p.fileName === d.doc_name && !p.dbId));
              return {
                id: `API-DOC-${d.id}`,
                dbId: d.id,
                fileName: d.doc_name,
                category: d.category || "Client Vault Document",
                businessName: d.business_name || existingLocal?.businessName || "Client Account",
                clientEmail: cleanUserEmail,
                requestId: "Corporate Vault",
                uploadedBy: d.uploaded_by || "Client",
                verifiedByQcs: Boolean(d.verified),
                reviewNote: d.review_note || "",
                uploadDate: d.issue_date || "Recently",
                expiryDate: d.expiry_date && d.expiry_date !== "No Expiry" ? d.expiry_date : "",
                mimeType: d.mime_type || existingLocal?.mimeType || "",
                fileSize: d.file_size || existingLocal?.fileSize || 0,
                hasFile: Boolean(d.has_file) || Boolean(existingLocal?.fileData),
                fileData: existingLocal?.fileData || ""
              };
            });
            const localOnly = prev.filter(
              (p) => !mappedApiDocs.some((a) => a.dbId === p.dbId || a.fileName === p.fileName)
            );
            const merged = [...mappedApiDocs, ...localOnly];
            saveVaultDocsLocally(merged);
            return merged;
          });
        }
      })
      .catch(() => {});
  }, [cleanUserEmail, navigate]);

  if (!user) return null;

  const handleLogout = () => {
    clearSessionUser();
    navigate("/login");
  };

  const handleCancelClientConsultation = async (booking) => {
    if (booking.dbId) {
      try {
        await fetch(`${API_BASE_URL}/consultations/${booking.dbId}/status`, {
          method: "PATCH",
          headers: getAuthHeaders(),
          body: JSON.stringify({ status: "Cancelled" })
        });
      } catch {
        // Fallback to local state
      }
    }

    const updated = consultations.map((c) =>
      c.id === booking.id ? { ...c, status: "Cancelled" } : c
    );
    setConsultations(updated);
    localStorage.setItem("ashcombe_consultations", JSON.stringify(updated));
    logPlatformActivity(`Client ${user.fullName} cancelled consultation ${booking.id} (time slot released)`);
  };

  const handleAddBusiness = (e) => {
    e.preventDefault();
    if (!newBizName) return;
    const newBiz = {
      id: `BIZ-${Date.now()}`,
      ownerEmail: user.email,
      name: newBizName,
      type: newBizType,
      rc: newBizRc || "Pending Verification",
      annualReturns: "Unverified (Client Declared)",
      tin: "Unverified",
      vat: "Under review",
      tcc: "Not available",
      scuml: "Unverified"
    };
    const updated = [...businesses, newBiz];
    setBusinesses(updated);
    localStorage.setItem("ashcombe_businesses", JSON.stringify(updated));
    logPlatformActivity(`Client ${user.fullName} linked business "${newBizName}" (${newBizType})`);
    setNewBizName("");
    setNewBizRc("");
    setShowAddBiz(false);
  };

  const handleClientVaultUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingDoc(true);
    setUploadStatus("");
    const activeBiz = businesses[activeBizIndex];
    const parsedFile = await readFileAsDataUrl(file);

    let dbDoc = null;
    try {
      const res = await fetch(`${API_BASE_URL}/documents`, {
        method: "POST",
        headers: getAuthHeaders(),
        body: JSON.stringify({
          docName: file.name,
          category: docCategory,
          businessName: activeBiz ? activeBiz.name : "General Account",
          mimeType: parsedFile?.mimeType || "",
          fileSize: parsedFile?.fileSize || 0,
          fileData: parsedFile?.fileData || "",
          uploadedBy: user.fullName || "Client"
        })
      });
      if (res.ok) {
        dbDoc = await res.json();
      }
    } catch {
      // Non-blocking local fallback
    }

    const newDoc = {
      id: dbDoc?.id ? `API-DOC-${dbDoc.id}` : `DOC-${Date.now()}`,
      dbId: dbDoc?.id || null,
      fileName: file.name,
      category: docCategory,
      businessName: activeBiz ? activeBiz.name : "General Account",
      clientEmail: user.email,
      requestId: "General Vault",
      uploadedBy: user.fullName || "Client",
      verifiedByQcs: false,
      uploadDate: new Date().toLocaleDateString("en-NG", { dateStyle: "medium" }),
      expiryDate: "",
      mimeType: parsedFile?.mimeType || "",
      fileSize: parsedFile?.fileSize || 0,
      fileData: parsedFile?.fileData || "",
      hasFile: Boolean(parsedFile?.fileData)
    };

    const updated = [newDoc, ...vaultDocs];
    setVaultDocs(updated);
    saveVaultDocsLocally(updated);
    logPlatformActivity(`Client ${user.fullName} uploaded "${file.name}" to Corporate Vault`);

    setUploadStatus(
      parsedFile?.tooLargeForInlinePreview
        ? `"${file.name}" logged to Vault (files over 4 MB are stored as metadata records).`
        : `"${file.name}" uploaded securely and queued for QCS verification.`
    );
    setUploadingDoc(false);
    e.target.value = "";
  };

  const handleOpenPreview = async (doc) => {
    setPreviewDoc(doc);
    if (doc.dbId && !doc.fileData) {
      setLoadingPreview(true);
      try {
        const res = await fetch(`${API_BASE_URL}/documents/${doc.dbId}`, {
          headers: getAuthHeaders()
        });
        if (res.ok) {
          const full = await res.json();
          setPreviewDoc((prev) =>
            prev
              ? {
                  ...prev,
                  fileData: full.file_data || "",
                  mimeType: full.mime_type || prev.mimeType,
                  fileSize: full.file_size || prev.fileSize,
                  reviewNote: full.review_note || prev.reviewNote
                }
              : null
          );
        }
      } catch {
        // Ignore network errors
      } finally {
        setLoadingPreview(false);
      }
    }
  };

  const activeBiz = businesses[activeBizIndex];

  return (
    <section className="section">
      <div className="container">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "1rem", marginBottom: "2rem" }}>
          <div>
            <span className="section-kicker">Ashcombe Client Workspace</span>
            <h1 className="section-heading" style={{ fontSize: "clamp(1.4rem, 3vw, 1.85rem)", marginBottom: "0.25rem" }}>
              Welcome back, {user.fullName?.split(" ")[0] || "Founder"}.
            </h1>
            <p style={{ color: "#5A687D" }}>
              Here is the current compliance snapshot for <strong>{activeBiz ? activeBiz.name : "your business"}</strong>.
            </p>
          </div>
          <div style={{ display: "flex", gap: "0.65rem", flexWrap: "wrap" }}>
            <button type="button" onClick={() => setShowAddBiz(!showAddBiz)} className="btn-outline">
              + Add Existing Business
            </button>
            <Link to="/consultation" className="btn-outline">+ Book Consultation</Link>
            <Link to="/services" className="btn-primary">+ Request New Filing</Link>
            <button type="button" onClick={handleLogout} className="btn-outline">Sign Out</button>
          </div>
        </div>

        <div style={{ display: "flex", gap: "0.6rem", flexWrap: "wrap", marginBottom: "1.5rem" }}>
          {businesses.map((biz, idx) => (
            <button
              key={biz.id || biz.name + idx}
              type="button"
              onClick={() => setActiveBizIndex(idx)}
              className={idx === activeBizIndex ? "btn-primary" : "btn-outline"}
              style={{ padding: "0.45rem 0.95rem", fontSize: "0.85rem" }}
            >
              {biz.name} ({biz.type} • {biz.rc})
            </button>
          ))}
        </div>

        {showAddBiz && (
          <div className="card" style={{ marginBottom: "1.5rem", maxWidth: "560px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.75rem" }}>
              <h3 className="card-title" style={{ marginBottom: 0 }}>Link Existing Nigerian Business</h3>
              <button type="button" className="modal-close-btn" onClick={() => setShowAddBiz(false)}>✕</button>
            </div>
            <form onSubmit={handleAddBusiness}>
              <div className="form-group">
                <label className="form-label">Registered Business / Company Name *</label>
                <input type="text" required className="form-input" value={newBizName} onChange={(e) => setNewBizName(e.target.value)} />
              </div>
              <div className="grid-2">
                <div className="form-group">
                  <label className="form-label">Entity Type *</label>
                  <select className="form-select" value={newBizType} onChange={(e) => setNewBizType(e.target.value)}>
                    <option value="BN">Business Name (BN)</option>
                    <option value="LTD">Limited Liability Company (LTD)</option>
                    <option value="NGO">Incorporated Trustees (NGO)</option>
                    <option value="Ltd/Gte">Company Ltd by Guarantee</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">RC / BN / IT Number</label>
                  <input type="text" className="form-input" value={newBizRc} onChange={(e) => setNewBizRc(e.target.value)} />
                </div>
              </div>
              <button type="submit" className="btn-primary">Save Business Profile</button>
            </form>
          </div>
        )}

        {activeBiz && (
          <div className="grid-4" style={{ marginBottom: "2.25rem" }}>
            <div className="card">
              <span className="status-badge badge-green">● {activeBiz.annualReturns}</span>
              <h4 style={{ marginTop: "0.75rem" }}>CAC Annual Returns</h4>
              <p style={{ fontSize: "0.84rem", color: "#5A687D", marginTop: "0.3rem" }}>
                Distinguishes QCS-verified statutory filings from client-declared records.
              </p>
            </div>
            <div className="card">
              <span className="status-badge badge-blue">● TIN: {activeBiz.tin}</span>
              <h4 style={{ marginTop: "0.75rem" }}>FIRS TIN &amp; TaxPro Max</h4>
              <p style={{ fontSize: "0.84rem", color: "#5A687D", marginTop: "0.3rem" }}>
                VAT Status: <strong>{activeBiz.vat}</strong>
              </p>
            </div>
            <div className="card">
              <span className="status-badge badge-yellow">● TCC: {activeBiz.tcc}</span>
              <h4 style={{ marginTop: "0.75rem" }}>Tax Clearance Certificate</h4>
              <p style={{ fontSize: "0.84rem", color: "#5A687D", marginTop: "0.3rem" }}>
                Annual corporate &amp; personal tax clearance standing.
              </p>
            </div>
            <div className="card">
              <span className="status-badge badge-grey">● SCUML: {activeBiz.scuml}</span>
              <h4 style={{ marginTop: "0.75rem" }}>Regulatory Applicability</h4>
              <p style={{ fontSize: "0.84rem", color: "#5A687D", marginTop: "0.3rem" }}>
                Assessed strictly based on DNFBP &amp; sector eligibility.
              </p>
            </div>
          </div>
        )}

        <div className="card" style={{ marginBottom: "2rem" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "0.75rem", marginBottom: "1rem" }}>
            <div>
              <span className="card-tag">Appointment Booking History</span>
              <h3 className="card-title" style={{ marginBottom: 0 }}>My Scheduled Consultations ({consultations.length})</h3>
            </div>
            <Link to="/consultation" className="btn-primary btn-sm">+ Schedule Session</Link>
          </div>

          {consultations.length === 0 ? (
            <p className="card-text" style={{ marginBottom: 0 }}>
              No consultations scheduled yet. Book a session with a QCS specialist anytime.
            </p>
          ) : (
            <div className="grid-3">
              {consultations.map((c) => {
                const cancelled = c.status === "Cancelled";
                return (
                  <div key={c.id} style={{ padding: "1rem", border: "1px solid #E2E8F0", borderRadius: "10px" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "0.4rem", marginBottom: "0.4rem" }}>
                      <strong>{c.id}</strong>
                      <span className={`status-badge ${cancelled ? "badge-red" : "badge-green"}`}>
                        {c.status}
                      </span>
                    </div>
                    <div style={{ fontWeight: 700, fontSize: "0.94rem", color: "#10243A" }}>{c.category}</div>
                    <div style={{ fontSize: "0.82rem", color: "#5A687D", marginTop: "0.35rem" }}>
                      Advisor: <strong>{c.assignedConsultant || "QCS Senior Advisor"}</strong>
                    </div>
                    <div style={{ fontSize: "0.82rem", color: "#5A687D" }}>
                      Schedule: <strong>{formatReadableDate(c.bookingDate)} • {c.timeSlot}</strong>
                    </div>
                    <div style={{ fontSize: "0.82rem", color: "#5A687D" }}>
                      Format: {c.format}
                    </div>
                    {!cancelled && c.status !== "Completed" && (
                      <button
                        type="button"
                        onClick={() => handleCancelClientConsultation(c)}
                        className="btn-outline btn-sm"
                        style={{ marginTop: "0.75rem", width: "100%", color: "#B91C1C", borderColor: "#FCA5A5" }}
                      >
                        Cancel Booking &amp; Release Slot
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="grid-2">
          <div className="card">
            <span className="card-tag">Service Request Tracker</span>
            <h3 className="card-title">Active &amp; Recent Filings</h3>
            {requests.length === 0 ? (
              <p className="card-text">
                No active filing requests yet. Start a new registration or post-incorporation update from the Services Catalogue.
              </p>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: "0.85rem" }}>
                {requests.map((req) => (
                  <div key={req.id} style={{ padding: "0.95rem", border: "1px solid #E2E8F0", borderRadius: "8px" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "0.5rem" }}>
                      <strong>{req.serviceTitle}</strong>
                      <span className="status-badge badge-yellow">{req.status}</span>
                    </div>
                    <div style={{ fontSize: "0.82rem", color: "#5A687D", marginTop: "0.25rem" }}>
                      Ref: {req.id} • Submitted {req.createdAt} • Assigned: {req.assignedStaff || "QCS Desk"}
                    </div>
                    {req.clientUpdateNote && (
                      <div style={{ fontSize: "0.83rem", background: "#F8FAFC", padding: "0.55rem 0.75rem", borderRadius: "6px", marginTop: "0.5rem", color: "#10243A" }}>
                        <strong>QCS Update:</strong> {req.clientUpdateNote}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}

            <div style={{ marginTop: "1.25rem", borderTop: "1px solid #E2E8F0", paddingTop: "1rem" }}>
              <strong style={{ fontSize: "0.85rem", color: "#10243A" }}>7-Stage Filing Workflow:</strong>
              <ul style={{ fontSize: "0.8rem", color: "#5A687D", paddingLeft: "1.1rem", marginTop: "0.4rem" }}>
                {REQUEST_STATUS_FLOW.map((step) => (
                  <li key={step.status} style={{ marginBottom: "0.22rem" }}>
                    <strong>{step.status}:</strong> {step.note}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="card">
            <span className="card-tag">Encrypted Corporate Vault</span>
            <h3 className="card-title">Statutory Records &amp; Certificates</h3>
            <p className="card-text">
              Upload your CAC Certificate, TIN, or Tax Clearance Certificate—or inspect and download completed documents uploaded by QCS.
            </p>

            <div className="form-group">
              <label className="form-label">Document Category</label>
              <select className="form-select" value={docCategory} onChange={(e) => setDocCategory(e.target.value)}>
                <option value="CAC Certificate / Status Report">CAC Certificate / Status Report</option>
                <option value="MEMART / Constitution">MEMART / Constitution</option>
                <option value="TIN / Tax Clearance Certificate">TIN / Tax Clearance Certificate</option>
                <option value="Director / Trustee Identification">Director / Trustee Identification</option>
                <option value="SCUML / Regulatory Certificate">SCUML / Regulatory Certificate</option>
              </select>
            </div>

            <div style={{ border: "1.5px dashed #CBD5E1", borderRadius: "10px", padding: "1.15rem", textAlign: "center", marginBottom: "1rem" }}>
              <p style={{ fontWeight: 600, marginBottom: "0.45rem", fontSize: "0.9rem" }}>
                {uploadingDoc ? "Uploading document..." : "Upload Supporting Document to Private Vault"}
              </p>
              <input
                type="file"
                disabled={uploadingDoc}
                onChange={handleClientVaultUpload}
                style={{ fontSize: "0.85rem", maxWidth: "100%" }}
              />
            </div>

            {uploadStatus && (
              <div style={{ background: "#DCFCE7", color: "#15803D", padding: "0.7rem 0.9rem", borderRadius: "8px", fontSize: "0.84rem", fontWeight: 600, marginBottom: "1rem" }}>
                {uploadStatus}
              </div>
            )}

            {vaultDocs.length > 0 && (
              <div style={{ display: "flex", flexDirection: "column", gap: "0.65rem", marginBottom: "1rem" }}>
                {vaultDocs.map((doc) => (
                  <div
                    key={doc.id}
                    style={{
                      padding: "0.75rem",
                      border: "1px solid #E2E8F0",
                      borderRadius: "8px",
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      flexWrap: "wrap",
                      gap: "0.5rem"
                    }}
                  >
                    <div style={{ minWidth: 0, flex: "1 1 200px" }}>
                      <div style={{ fontWeight: 600, fontSize: "0.88rem", wordBreak: "break-word" }}>{doc.fileName}</div>
                      <div style={{ fontSize: "0.78rem", color: "#5A687D" }}>
                        {doc.category} • {doc.businessName} • Uploaded {doc.uploadDate}
                        {doc.expiryDate ? ` • Expires: ${doc.expiryDate}` : ""}
                      </div>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: "0.45rem", flexWrap: "wrap" }}>
                      <span className={`status-badge ${doc.verifiedByQcs ? "badge-green" : "badge-grey"}`}>
                        {doc.verifiedByQcs ? "QCS Verified" : "Pending Review"}
                      </span>
                      <button
                        type="button"
                        className="btn-outline btn-sm"
                        onClick={() => handleOpenPreview(doc)}
                      >
                        View
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div className="ndpa-box">
              Documents are stored privately with role-based access controls and time-limited access links in alignment with the Nigeria Data Protection Act (NDPA).
            </div>
          </div>
        </div>
      </div>

      <DocumentPreviewModal
        key={previewDoc?.id || "closed"}
        doc={previewDoc}
        loadingFile={loadingPreview}
        onClose={() => setPreviewDoc(null)}
        canVerify={false}
      />
    </section>
  );
}
