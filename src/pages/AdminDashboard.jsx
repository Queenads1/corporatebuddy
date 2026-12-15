import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import {
  SERVICE_CATEGORIES,
  DEFAULT_CONSULTATION_SLOTS,
  CONSULTATION_STATUSES,
  REQUEST_STATUS_FLOW,
  STAFF_ROLES
} from "../data/ashcombeData";
import { API_BASE_URL, getAuthHeaders } from "../api";
import {
  VERIFIED_ADVISORS,
  getSessionUser,
  clearSessionUser,
  getDynamicServices,
  getLagosDateOffset,
  formatReadableDate,
  logPlatformActivity,
  readFileAsDataUrl,
  saveVaultDocsLocally
} from "../utils/portalHelpers";
import DocumentPreviewModal from "../components/DocumentPreviewModal";

export default function AdminDashboard() {
  const navigate = useNavigate();
  const adminUser = getSessionUser();
  const isStaff = adminUser && (adminUser.role === "admin" || adminUser.role === "consultant");

  useEffect(() => {
    if (!isStaff) {
      navigate("/admin-login");
    }
  }, [isStaff, navigate]);

  const currentStaffRole =
    adminUser?.staffRole ||
    (adminUser?.role === "consultant" ? "Senior Corporate Consultant" : "Super Admin");
  const isSuperAdmin = adminUser?.role === "admin";
  const isSupportOfficer = currentStaffRole === "Support / Intake Officer" || currentStaffRole === "Customer Support";

  const NAV_GROUPS = [
    {
      label: "Workspace",
      items: [{ id: "Executive Overview", label: "Executive Overview" }]
    },
    {
      label: "Client Operations",
      items: [
        { id: "Document Vault", label: "Document Vault" },
        { id: "Consultations", label: "Consultations" },
        { id: "Service Filings", label: "Service Filings" }
      ]
    },
    {
      label: "Administration",
      items: [
        { id: "Clients & Access", label: "Clients & Access" },
        ...(isSuperAdmin ? [{ id: "Staff & Access", label: "Staff & Access" }] : []),
        ...(!isSupportOfficer ? [{ id: "Services & Pricing", label: "Services & Pricing" }] : [])
      ]
    }
  ];

  const [activeTab, setActiveTab] = useState("Executive Overview");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [syncing, setSyncing] = useState(false);

  const [services, setServices] = useState(getDynamicServices);
  const [requests, setRequests] = useState(() =>
    JSON.parse(localStorage.getItem("ashcombe_requests") || "[]")
  );
  const [consultations, setConsultations] = useState(() =>
    JSON.parse(localStorage.getItem("ashcombe_consultations") || "[]")
  );
  const [slots, setSlots] = useState(
    () => JSON.parse(localStorage.getItem("ashcombe_slots") || "null") || DEFAULT_CONSULTATION_SLOTS
  );
  const [newSlotInput, setNewSlotInput] = useState("");
  const [blockedSlotKeys, setBlockedSlotKeys] = useState(() =>
    JSON.parse(localStorage.getItem("ashcombe_blocked_slots") || "[]")
  );
  const [manageSlotDate, setManageSlotDate] = useState(getLagosDateOffset(1));
  const [vaultDocs, setVaultDocs] = useState(() =>
    JSON.parse(localStorage.getItem("ashcombe_vault_docs") || "[]")
  );
  const [businesses, setBusinesses] = useState(() =>
    JSON.parse(localStorage.getItem("ashcombe_businesses") || "[]")
  );
  const [staffMembers, setStaffMembers] = useState(() => {
    const savedStaff = JSON.parse(localStorage.getItem("ashcombe_staff") || "null");
    if (savedStaff && savedStaff.length > 0) return savedStaff;
    const starter = [
      {
        id: "STF-01",
        fullName: "Uchedu Chidimma Esther, SICBC",
        email: "admin@ashcombe.ng",
        role: "Super Admin",
        specialty: "Executive Governance & CAC Compliance",
        tempPassword: "",
        active: true,
        revoked: false
      },
      {
        id: "STF-02",
        fullName: "Barr. Chukwuma Nwosu, LL.M",
        email: "chukwuma@ashcombe.ng",
        role: "Senior Corporate Consultant",
        specialty: "FIRS Tax, Trademark & NGO Trustees",
        tempPassword: "",
        active: true,
        revoked: false
      }
    ];
    localStorage.setItem("ashcombe_staff", JSON.stringify(starter));
    return starter;
  });
  const [dbClients, setDbClients] = useState([]);
  const [revokedClients, setRevokedClients] = useState(() =>
    JSON.parse(localStorage.getItem("ashcombe_revoked_clients") || "[]")
  );
  const [payments, setPayments] = useState(() =>
    JSON.parse(localStorage.getItem("ashcombe_payments") || "[]")
  );
  const [enquiries, setEnquiries] = useState(() =>
    JSON.parse(localStorage.getItem("ashcombe_enquiries") || "[]")
  );
  const [activities, setActivities] = useState(() =>
    JSON.parse(localStorage.getItem("ashcombe_activity") || "[]")
  );

  // Vault Inspector & Filters
  const [vaultSearch, setVaultSearch] = useState("");
  const [vaultFilter, setVaultFilter] = useState("All");
  const [inspectedDoc, setInspectedDoc] = useState(null);
  const [loadingInspectedFile, setLoadingInspectedFile] = useState(false);

  // Client & Staff Filters / Feedback
  const [clientSearch, setClientSearch] = useState("");
  const [selectedReqId, setSelectedReqId] = useState(null);
  const [staffFeedback, setStaffFeedback] = useState(null);
  const [creatingStaff, setCreatingStaff] = useState(false);
  const [passwordEditMap, setPasswordEditMap] = useState({});
  const [vaultUploadFeedback, setVaultUploadFeedback] = useState("");
  const [adminSelectedFile, setAdminSelectedFile] = useState(null);

  const [newServiceForm, setNewServiceForm] = useState({
    title: "",
    category: SERVICE_CATEGORIES[0],
    price: "",
    priceType: "fixed",
    estimatedPeriod: "3 – 5 Working Days",
    consultationMode: "Recommended",
    summary: "",
    requiredUploads: ""
  });

  const [adminDocForm, setAdminDocForm] = useState({
    fileName: "",
    category: "Completed CAC Certificate",
    businessName: "",
    clientEmail: "",
    requestId: "",
    expiryDate: ""
  });

  const [newStaffForm, setNewStaffForm] = useState({
    fullName: "",
    email: "",
    role: STAFF_ROLES[1].role,
    specialty: "Corporate & CAC Filings",
    tempPassword: ""
  });

  const [newPaymentForm, setNewPaymentForm] = useState({
    clientName: "",
    reference: "",
    serviceTitle: "",
    amount: "",
    method: "Paystack / Bank Transfer"
  });

  const handleAuthExpired = useCallback(
    (msg) => {
      clearSessionUser();
      navigate("/admin-login", {
        state: {
          revokedMessage:
            msg || "Your session token expired or was issued offline. Please sign in again to connect to the live server."
        }
      });
    },
    [navigate]
  );

  const fetchRemoteData = useCallback(() => {
    const defaultLocalStaff = JSON.parse(localStorage.getItem("ashcombe_staff") || "[]");
    const activeToken = localStorage.getItem("cb_token") || localStorage.getItem("ashcombe_token");
    if (!activeToken || activeToken === "qcs_local_session_token") {
      handleAuthExpired("Offline session detected. Please sign in again with your admin credentials to obtain a live server token.");
      return;
    }

    // Check live staff session & revocation status
    fetch(`${API_BASE_URL}/auth/me`, { headers: getAuthHeaders() })
      .then(async (res) => {
        if (res.status === 401) {
          handleAuthExpired("Your admin session has expired or is invalid. Please sign in again.");
          return;
        }
        if (res.status === 403) {
          const data = await res.json().catch(() => ({}));
          if (data?.code === "ACCESS_REVOKED") {
            handleAuthExpired(data.message || "Access Revoked: Your portal access has been revoked.");
          }
        }
      })
      .catch(() => {});

    // 1. Live Consultations
    fetch(`${API_BASE_URL}/consultations`, { headers: getAuthHeaders() })
      .then((res) => (res.ok ? res.json() : null))
      .then((rows) => {
        if (Array.isArray(rows) && rows.length > 0) {
          setConsultations(
            rows.map((r) => ({
              id: r.booking_reference || `CONS-${r.id}`,
              dbId: r.id,
              fullName: r.client_name,
              phone: r.client_phone,
              category: r.category,
              bookingDate: r.slot_date,
              timeSlot: r.slot_time,
              format: r.meeting_format,
              assignedConsultant: r.advisor_name || VERIFIED_ADVISORS[0].name,
              status: r.status || "Confirmed"
            }))
          );
        }
      })
      .catch(() => {});

    // 2. Live Client & QCS Vault Documents
    fetch(`${API_BASE_URL}/documents`, { headers: getAuthHeaders() })
      .then((res) => (res.ok ? res.json() : null))
      .then((docs) => {
        if (Array.isArray(docs)) {
          setVaultDocs((prev) => {
            const mappedApiDocs = docs.map((d) => {
              const localMatch = prev.find((p) => p.dbId === d.id || (p.fileName === d.doc_name && !p.dbId));
              return {
                id: `API-DOC-${d.id}`,
                dbId: d.id,
                fileName: d.doc_name,
                category: d.category || "Client Vault Document",
                businessName: d.business_name || d.client_name || localMatch?.businessName || "Client Entity",
                clientName: d.client_name || "",
                clientEmail: d.client_email || localMatch?.clientEmail || "",
                requestId: "Vault",
                uploadedBy: d.uploaded_by || d.client_name || "Client",
                verifiedByQcs: Boolean(d.verified),
                reviewNote: d.review_note || "",
                uploadDate: d.issue_date || "Recently",
                expiryDate: d.expiry_date && d.expiry_date !== "No Expiry" ? d.expiry_date : "",
                mimeType: d.mime_type || localMatch?.mimeType || "",
                fileSize: d.file_size || localMatch?.fileSize || 0,
                hasFile: Boolean(d.has_file) || Boolean(localMatch?.fileData),
                fileData: localMatch?.fileData || ""
              };
            });
            const localOnly = prev.filter(
              (p) => !mappedApiDocs.some((a) => a.dbId === p.dbId || a.fileName === p.fileName)
            );
            return [...mappedApiDocs, ...localOnly];
          });
        }
      })
      .catch(() => {});

    // 3. Live Service Requests
    fetch(`${API_BASE_URL}/service-requests`, { headers: getAuthHeaders() })
      .then((res) => (res.ok ? res.json() : null))
      .then((rows) => {
        if (Array.isArray(rows) && rows.length > 0) {
          setRequests((prev) => {
            const mappedApi = rows.map((r) => ({
              id: r.reference_number || `REQ-${r.id}`,
              dbId: r.id,
              serviceTitle: r.service_title,
              applicantName: r.client_name || "Client",
              email: r.client_email || "",
              phone: "",
              existingBusiness: "",
              status: r.status || "Request submitted",
              clientUpdateNote: r.client_action || r.latest_update || "",
              internalNotes: "",
              assignedStaff: "Unassigned",
              paymentStatus: "Unpaid",
              details: { notes: r.latest_update },
              createdAt: r.created_at ? new Date(r.created_at).toLocaleDateString("en-NG", { dateStyle: "medium" }) : "Recently"
            }));
            const localOnly = prev.filter((p) => !mappedApi.some((a) => a.id === p.id));
            return [...mappedApi, ...localOnly];
          });
        }
      })
      .catch(() => {});

    // 4. Live Contact Enquiries
    fetch(`${API_BASE_URL}/inquiries`, { headers: getAuthHeaders() })
      .then((res) => (res.ok ? res.json() : null))
      .then((rows) => {
        if (Array.isArray(rows) && rows.length > 0) {
          setEnquiries((prev) => {
            const mapped = rows.map((r) => ({
              id: `API-INQ-${r.id}`,
              name: r.full_name || "Website Visitor",
              email: r.email,
              subject: r.subject,
              message: r.message,
              createdAt: r.created_at ? new Date(r.created_at).toLocaleDateString("en-NG", { dateStyle: "medium" }) : "Recently"
            }));
            const localOnly = prev.filter((p) => !mapped.some((m) => m.email === p.email && m.message === p.message));
            return [...mapped, ...localOnly];
          });
        }
      })
      .catch(() => {});

    // 5. Live Registered Clients & Staff Users (Super Admin)
    if (isSuperAdmin) {
      fetch(`${API_BASE_URL}/admin/users`, { headers: getAuthHeaders() })
        .then((res) => (res.ok ? res.json() : null))
        .then((users) => {
          if (Array.isArray(users)) {
            const clientsFromDb = users
              .filter((u) => u.role === "client")
              .map((u) => ({
                dbId: u.id,
                fullName: u.full_name,
                email: (u.email || "").trim().toLowerCase(),
                phone: u.phone || "",
                isActive: u.is_active !== 0,
                createdAt: u.created_at
              }));
            setDbClients(clientsFromDb);

            const dbRevokedEmails = clientsFromDb.filter((c) => !c.isActive).map((c) => c.email);
            setRevokedClients((prev) => {
              const dbActiveEmails = new Set(clientsFromDb.filter((c) => c.isActive).map((c) => c.email));
              const kept = prev.filter((e) => !dbActiveEmails.has(e));
              const merged = Array.from(new Set([...kept, ...dbRevokedEmails]));
              localStorage.setItem("ashcombe_revoked_clients", JSON.stringify(merged));
              return merged;
            });

            const staffFromDb = users
              .filter((u) => u.role === "admin" || u.role === "consultant")
              .map((u) => {
                const localMatch = defaultLocalStaff.find(
                  (ls) => (ls.email || "").trim().toLowerCase() === (u.email || "").trim().toLowerCase()
                );
                return {
                  id: `DB-STF-${u.id}`,
                  dbId: u.id,
                  fullName: u.full_name,
                  email: (u.email || "").trim().toLowerCase(),
                  dbRole: u.role,
                  role:
                    u.staff_role ||
                    localMatch?.role ||
                    (u.role === "admin" ? "Super Admin" : "Senior Corporate Consultant"),
                  specialty: u.specialty || localMatch?.specialty || "Corporate & Regulatory Advisory",
                  tempPassword: localMatch?.tempPassword || "",
                  active: u.is_active !== 0,
                  revoked: u.is_active === 0
                };
              });

            const localOnlyStaff = defaultLocalStaff.filter(
              (ls) => !staffFromDb.some((ds) => ds.email === (ls.email || "").trim().toLowerCase())
            );
            const mergedStaff = [...staffFromDb, ...localOnlyStaff];
            setStaffMembers(mergedStaff);
            localStorage.setItem("ashcombe_staff", JSON.stringify(mergedStaff));
          }
        })
        .catch(() => {});
    }
  }, [isSuperAdmin, handleAuthExpired]);

  const handleManualSync = () => {
    setSyncing(true);
    setActivities(JSON.parse(localStorage.getItem("ashcombe_activity") || "[]"));
    fetchRemoteData();
    setTimeout(() => setSyncing(false), 350);
  };

  useEffect(() => {
    if (isStaff) {
      fetchRemoteData();
    }
  }, [isStaff, fetchRemoteData]);

  if (!isStaff) return null;

  const handleLogout = () => {
    clearSessionUser();
    navigate("/admin-login");
  };

  const handleSelectNav = (tabId) => {
    setActiveTab(tabId);
    setSidebarOpen(false);
  };

  const handleUpdateServicePrice = (slug, newPrice) => {
    if (!isSuperAdmin) return;
    const updated = services.map((s) =>
      s.slug === slug ? { ...s, price: Number(newPrice) } : s
    );
    setServices(updated);
    localStorage.setItem("ashcombe_services", JSON.stringify(updated));
    logPlatformActivity(`Super Admin updated service price for ${slug} to ₦${Number(newPrice).toLocaleString()}`);
  };

  const handleToggleServiceActive = (slug) => {
    if (!isSuperAdmin) return;
    const updated = services.map((s) =>
      s.slug === slug ? { ...s, active: s.active === false ? true : false } : s
    );
    setServices(updated);
    localStorage.setItem("ashcombe_services", JSON.stringify(updated));
  };

  const handleCreateService = (e) => {
    e.preventDefault();
    if (!isSuperAdmin) return;
    const slug = newServiceForm.title.toLowerCase().replace(/[^a-z0-9]+/g, "-");
    const created = {
      ...newServiceForm,
      slug,
      stage: newServiceForm.category,
      price: Number(newServiceForm.price) || 0,
      active: true,
      whoFor: "Nigerian businesses and organizations.",
      whatQcsHandles: ["Full QCS statutory review and filing coordination"],
      whatYouPrepare: [newServiceForm.requiredUploads || "Valid Gov ID & Corporate Records"],
      pricingNote: "Confirmed by QCS prior to payment.",
      cta: `Request ${newServiceForm.title}`
    };
    const updated = [created, ...services];
    setServices(updated);
    localStorage.setItem("ashcombe_services", JSON.stringify(updated));
    logPlatformActivity(`Super Admin added new service "${newServiceForm.title}"`);
    setNewServiceForm({
      title: "",
      category: SERVICE_CATEGORIES[0],
      price: "",
      priceType: "fixed",
      estimatedPeriod: "3 – 5 Working Days",
      consultationMode: "Recommended",
      summary: "",
      requiredUploads: ""
    });
  };

  const updateRequestField = (id, field, value) => {
    const updated = requests.map((r) => (r.id === id ? { ...r, [field]: value } : r));
    setRequests(updated);
    localStorage.setItem("ashcombe_requests", JSON.stringify(updated));
    if (field === "status") {
      logPlatformActivity(`${adminUser.fullName} (${currentStaffRole}) updated ${id} status to "${value}"`);
    }
  };

  const updateConsultationField = async (id, field, value) => {
    const target = consultations.find((c) => c.id === id);
    if (target?.dbId && field === "status") {
      try {
        await fetch(`${API_BASE_URL}/consultations/${target.dbId}/status`, {
          method: "PATCH",
          headers: getAuthHeaders(),
          body: JSON.stringify({ status: value })
        });
      } catch {
        // Fallback to local state
      }
    }

    const updated = consultations.map((c) => (c.id === id ? { ...c, [field]: value } : c));
    setConsultations(updated);
    localStorage.setItem("ashcombe_consultations", JSON.stringify(updated));
    logPlatformActivity(`${adminUser.fullName} updated consultation ${id} (${field}: ${value})`);
  };

  const toggleDateSlotBlocked = (dateStr, slotStr) => {
    const key = `${dateStr}|${slotStr}`;
    const updated = blockedSlotKeys.includes(key)
      ? blockedSlotKeys.filter((k) => k !== key)
      : [...blockedSlotKeys, key];
    setBlockedSlotKeys(updated);
    localStorage.setItem("ashcombe_blocked_slots", JSON.stringify(updated));
    logPlatformActivity(
      `${adminUser.fullName} ${updated.includes(key) ? "disabled" : "re-enabled"} slot ${slotStr} on ${formatReadableDate(dateStr)}`
    );
  };

  const handleAddSlot = (e) => {
    e.preventDefault();
    if (!newSlotInput.trim() || slots.includes(newSlotInput.trim())) return;
    const updated = [...slots, newSlotInput.trim()];
    setSlots(updated);
    localStorage.setItem("ashcombe_slots", JSON.stringify(updated));
    setNewSlotInput("");
  };

  const handleRemoveSlot = (slotToRemove) => {
    const updated = slots.filter((s) => s !== slotToRemove);
    setSlots(updated);
    localStorage.setItem("ashcombe_slots", JSON.stringify(updated));
  };

  // Document Vault: Inspect & Verify
  const handleInspectDoc = async (doc) => {
    setInspectedDoc(doc);
    if (doc.dbId && !doc.fileData) {
      setLoadingInspectedFile(true);
      try {
        const res = await fetch(`${API_BASE_URL}/documents/${doc.dbId}`, {
          headers: getAuthHeaders()
        });
        if (res.ok) {
          const full = await res.json();
          const hydrated = {
            ...doc,
            fileData: full.file_data || "",
            mimeType: full.mime_type || doc.mimeType,
            fileSize: full.file_size || doc.fileSize,
            reviewNote: full.review_note || doc.reviewNote
          };
          setInspectedDoc(hydrated);
          setVaultDocs((prev) => prev.map((d) => (d.id === doc.id ? hydrated : d)));
        }
      } catch {
        // Ignore network errors
      } finally {
        setLoadingInspectedFile(false);
      }
    }
  };

  const handleVerifyDoc = async (doc, nextVerified, reviewNote = "") => {
    if (doc.dbId) {
      try {
        await fetch(`${API_BASE_URL}/documents/${doc.dbId}/verify`, {
          method: "PATCH",
          headers: getAuthHeaders(),
          body: JSON.stringify({ verified: nextVerified, reviewNote })
        });
      } catch {
        // Fallback to local update
      }
    }

    const updated = vaultDocs.map((d) =>
      d.id === doc.id ? { ...d, verifiedByQcs: nextVerified, reviewNote } : d
    );
    setVaultDocs(updated);
    saveVaultDocsLocally(updated);
    if (inspectedDoc?.id === doc.id) {
      setInspectedDoc({ ...doc, verifiedByQcs: nextVerified, reviewNote });
    }
    logPlatformActivity(
      `${adminUser.fullName} ${nextVerified ? "verified" : "marked pending"} document "${doc.fileName}"`
    );
  };

  const handleAdminFilePick = async (e) => {
    const file = e.target.files?.[0];
    if (!file) {
      setAdminSelectedFile(null);
      setAdminDocForm((prev) => ({ ...prev, fileName: "" }));
      return;
    }
    const parsed = await readFileAsDataUrl(file);
    setAdminSelectedFile(parsed);
    setAdminDocForm((prev) => ({ ...prev, fileName: file.name }));
  };

  const handleAdminUploadDoc = async (e) => {
    e.preventDefault();
    if (!adminDocForm.fileName) return;
    setVaultUploadFeedback("");

    let dbDoc = null;
    try {
      const res = await fetch(`${API_BASE_URL}/documents`, {
        method: "POST",
        headers: getAuthHeaders(),
        body: JSON.stringify({
          docName: adminDocForm.fileName,
          category: adminDocForm.category,
          businessName: adminDocForm.businessName,
          clientEmail: adminDocForm.clientEmail.trim().toLowerCase(),
          expiryDate: adminDocForm.expiryDate || "No Expiry",
          mimeType: adminSelectedFile?.mimeType || "",
          fileSize: adminSelectedFile?.fileSize || 0,
          fileData: adminSelectedFile?.fileData || "",
          uploadedBy: adminUser.fullName || "QCS Admin",
          verified: true
        })
      });
      if (res.ok) {
        dbDoc = await res.json();
      }
    } catch {
      // Non-blocking fallback
    }

    const newDoc = {
      id: dbDoc?.id ? `API-DOC-${dbDoc.id}` : `DOC-${Date.now()}`,
      dbId: dbDoc?.id || null,
      ...adminDocForm,
      clientEmail: adminDocForm.clientEmail.trim().toLowerCase(),
      uploadedBy: adminUser.fullName || "QCS Admin",
      verifiedByQcs: true,
      uploadDate: new Date().toLocaleDateString("en-NG", { dateStyle: "medium" }),
      mimeType: adminSelectedFile?.mimeType || "",
      fileSize: adminSelectedFile?.fileSize || 0,
      fileData: adminSelectedFile?.fileData || "",
      hasFile: Boolean(adminSelectedFile?.fileData)
    };
    const updated = [newDoc, ...vaultDocs];
    setVaultDocs(updated);
    saveVaultDocsLocally(updated);
    logPlatformActivity(`${adminUser.fullName} published "${adminDocForm.fileName}" to client vault`);
    setVaultUploadFeedback(`Published "${adminDocForm.fileName}" to client vault.`);
    setAdminSelectedFile(null);
    setAdminDocForm({
      fileName: "",
      category: "Completed CAC Certificate",
      businessName: "",
      clientEmail: "",
      requestId: "",
      expiryDate: ""
    });
  };

  // Staff Management (Fixed MySQL Persistence & Validation)
  const handleOnboardStaff = async (e) => {
    e.preventDefault();
    if (!isSuperAdmin) return;
    setStaffFeedback(null);
    setCreatingStaff(true);

    const cleanEmail = newStaffForm.email.trim().toLowerCase();
    const dbRole = newStaffForm.role === "Super Admin" ? "admin" : "consultant";

    let createdDbId = null;
    try {
      const res = await fetch(`${API_BASE_URL}/admin/staff`, {
        method: "POST",
        headers: getAuthHeaders(),
        body: JSON.stringify({
          fullName: newStaffForm.fullName.trim(),
          email: cleanEmail,
          role: dbRole,
          staffRole: newStaffForm.role,
          specialty: newStaffForm.specialty.trim(),
          password: newStaffForm.tempPassword
        })
      });

      const data = await res.json().catch(() => ({}));
      if (res.status === 401) {
        handleAuthExpired("Your admin session token expired or is invalid. Please sign in again.");
        setCreatingStaff(false);
        return;
      }
      if (!res.ok) {
        setStaffFeedback({
          type: "error",
          text: data.message || `Could not create staff account (HTTP ${res.status}).`
        });
        setCreatingStaff(false);
        return;
      }
      createdDbId = data.id || null;
    } catch {
      // Offline / unreachable fallback
    }

    const newMember = {
      id: createdDbId ? `DB-STF-${createdDbId}` : `STF-${Math.floor(100 + Math.random() * 900)}`,
      dbId: createdDbId,
      ...newStaffForm,
      email: cleanEmail,
      dbRole,
      active: true,
      revoked: false
    };
    const updated = [newMember, ...staffMembers.filter((m) => m.email !== cleanEmail)];
    setStaffMembers(updated);
    localStorage.setItem("ashcombe_staff", JSON.stringify(updated));
    logPlatformActivity(`Onboarded Staff ${newStaffForm.fullName} (${cleanEmail}) as ${newStaffForm.role}`);

    setStaffFeedback({
      type: "success",
      text: createdDbId
        ? `Staff account created in database for ${cleanEmail}. They can now sign in immediately.`
        : `Staff account saved locally for ${cleanEmail} (server offline).`
    });

    setNewStaffForm({
      fullName: "",
      email: "",
      role: STAFF_ROLES[1].role,
      specialty: "Corporate & CAC Filings",
      tempPassword: ""
    });
    setCreatingStaff(false);
  };

  const handleToggleStaffAccess = async (staffMember) => {
    if (!isSuperAdmin) return;
    const isCurrentlyActive = staffMember.active !== false && !staffMember.revoked;
    const nextActive = !isCurrentlyActive;

    if (staffMember.dbId) {
      try {
        const res = await fetch(`${API_BASE_URL}/admin/users/${staffMember.dbId}/access`, {
          method: "PATCH",
          headers: getAuthHeaders(),
          body: JSON.stringify({ isActive: nextActive })
        });
        if (!res.ok) {
          const data = await res.json().catch(() => ({}));
          setStaffFeedback({ type: "error", text: data.message || "Failed to update staff access." });
          return;
        }
      } catch {
        // Fallback to local update
      }
    }

    const updated = staffMembers.map((st) =>
      st.id === staffMember.id ? { ...st, active: nextActive, revoked: !nextActive } : st
    );
    setStaffMembers(updated);
    localStorage.setItem("ashcombe_staff", JSON.stringify(updated));
    logPlatformActivity(
      `${nextActive ? "Restored" : "Revoked"} portal access for staff ${staffMember.fullName} (${staffMember.email})`
    );
    setStaffFeedback({
      type: "success",
      text: `${nextActive ? "Restored" : "Revoked"} portal access for ${staffMember.fullName}.`
    });
  };

  const handleSaveStaffPassword = async (staffMember) => {
    if (!isSuperAdmin) return;
    const nextPassword = (passwordEditMap[staffMember.id] ?? staffMember.tempPassword ?? "").trim();
    if (nextPassword.length < 6) {
      setStaffFeedback({ type: "error", text: "Password must be at least 6 characters." });
      return;
    }

    if (staffMember.dbId) {
      try {
        const res = await fetch(`${API_BASE_URL}/admin/users/${staffMember.dbId}/password`, {
          method: "PATCH",
          headers: getAuthHeaders(),
          body: JSON.stringify({ password: nextPassword })
        });
        if (!res.ok) {
          const data = await res.json().catch(() => ({}));
          setStaffFeedback({ type: "error", text: data.message || "Failed to update staff password." });
          return;
        }
      } catch {
        // Fallback to local update
      }
    }

    const updated = staffMembers.map((m) =>
      m.id === staffMember.id ? { ...m, tempPassword: nextPassword } : m
    );
    setStaffMembers(updated);
    localStorage.setItem("ashcombe_staff", JSON.stringify(updated));
    setStaffFeedback({ type: "success", text: `Password updated for ${staffMember.fullName}.` });
  };

  const handleRemoveStaffAccount = async (staffMember) => {
    if (!isSuperAdmin) return;
    if (staffMember.dbId) {
      try {
        const res = await fetch(`${API_BASE_URL}/admin/users/${staffMember.dbId}`, {
          method: "DELETE",
          headers: getAuthHeaders()
        });
        if (!res.ok) {
          const data = await res.json().catch(() => ({}));
          setStaffFeedback({ type: "error", text: data.message || "Failed to delete staff account." });
          return;
        }
      } catch {
        // Fallback to local removal
      }
    }

    const updated = staffMembers.filter((s) => s.id !== staffMember.id);
    setStaffMembers(updated);
    localStorage.setItem("ashcombe_staff", JSON.stringify(updated));
    logPlatformActivity(`Removed staff account ${staffMember.fullName} (${staffMember.email})`);
  };

  // Client Access Revocation (DB + LocalStorage)
  const handleToggleClientAccess = async (clientRecord) => {
    if (!isSuperAdmin || !clientRecord?.email) return;
    const normEmail = clientRecord.email.trim().toLowerCase();
    const isCurrentlyRevoked = clientRecord.isRevoked;
    const nextActive = isCurrentlyRevoked;

    if (clientRecord.dbId) {
      try {
        await fetch(`${API_BASE_URL}/admin/users/${clientRecord.dbId}/access`, {
          method: "PATCH",
          headers: getAuthHeaders(),
          body: JSON.stringify({ isActive: nextActive })
        });
      } catch {
        // Non-blocking fallback
      }
    }

    setDbClients((prev) =>
      prev.map((c) => (c.email === normEmail ? { ...c, isActive: nextActive } : c))
    );

    const updated = nextActive
      ? revokedClients.filter((e) => e !== normEmail)
      : Array.from(new Set([...revokedClients, normEmail]));
    setRevokedClients(updated);
    localStorage.setItem("ashcombe_revoked_clients", JSON.stringify(updated));
    logPlatformActivity(`${nextActive ? "Restored" : "Revoked"} client portal access for ${normEmail}`);
  };

  const handleRecordPayment = (e) => {
    e.preventDefault();
    if (!isSuperAdmin) return;
    const record = {
      id: `PAY-${Date.now()}`,
      ...newPaymentForm,
      amount: Number(newPaymentForm.amount) || 0,
      date: new Date().toLocaleDateString("en-NG", { dateStyle: "medium" })
    };
    const updated = [record, ...payments];
    setPayments(updated);
    localStorage.setItem("ashcombe_payments", JSON.stringify(updated));
    logPlatformActivity(`Payment of ₦${record.amount.toLocaleString()} recorded for ${record.clientName}`);
    setNewPaymentForm({ clientName: "", reference: "", serviceTitle: "", amount: "", method: "Paystack / Bank Transfer" });
  };

  const updateBusinessCompliance = (bizId, field, value) => {
    const updated = businesses.map((b) => (b.id === bizId ? { ...b, [field]: value } : b));
    setBusinesses(updated);
    localStorage.setItem("ashcombe_businesses", JSON.stringify(updated));
  };

  // Computed Executive Metrics
  const totalRevenue = payments.reduce((sum, p) => sum + (Number(p.amount) || 0), 0);
  const activeRequestsCount = requests.filter((r) => r.status !== "Completed").length;
  const completedJobsCount = requests.filter((r) => r.status === "Completed").length;
  const upcomingConsultationsCount = consultations.filter(
    (c) => c.status !== "Completed" && c.status !== "Cancelled"
  ).length;
  const pendingDocsCount = vaultDocs.filter((d) => !d.verifiedByQcs).length;

  // Unified Client Directory (MySQL users + local requests/businesses/docs)
  const unifiedClientEmails = Array.from(
    new Set(
      [
        ...dbClients.map((c) => c.email),
        ...requests.map((r) => r.email),
        ...businesses.map((b) => b.ownerEmail),
        ...vaultDocs.map((d) => d.clientEmail)
      ]
        .filter(Boolean)
        .map((e) => e.trim().toLowerCase())
    )
  );

  const clientDirectory = unifiedClientEmails.map((email) => {
    const dbClient = dbClients.find((c) => c.email === email);
    const req = requests.find((r) => (r.email || "").toLowerCase() === email);
    const clientBiz = businesses.filter((b) => (b.ownerEmail || "").toLowerCase() === email);
    const isRevoked = dbClient ? !dbClient.isActive : revokedClients.includes(email);
    return {
      email,
      dbId: dbClient?.dbId || null,
      fullName: dbClient?.fullName || req?.applicantName || "Registered Client",
      phone: dbClient?.phone || req?.phone || "—",
      businessesLabel: clientBiz.map((b) => b.name).join(", ") || req?.existingBusiness || "—",
      source: dbClient ? "Registered Account" : "Activity Record",
      isRevoked
    };
  });

  const filteredClients = clientDirectory.filter((c) => {
    const q = clientSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      c.fullName.toLowerCase().includes(q) ||
      c.email.toLowerCase().includes(q) ||
      c.businessesLabel.toLowerCase().includes(q)
    );
  });

  const filteredVaultDocs = vaultDocs.filter((doc) => {
    const matchesStatus =
      vaultFilter === "All" ||
      (vaultFilter === "Pending Review" && !doc.verifiedByQcs) ||
      (vaultFilter === "QCS Verified" && doc.verifiedByQcs);
    const q = vaultSearch.trim().toLowerCase();
    const matchesQuery =
      !q ||
      (doc.fileName || "").toLowerCase().includes(q) ||
      (doc.clientEmail || "").toLowerCase().includes(q) ||
      (doc.businessName || "").toLowerCase().includes(q) ||
      (doc.category || "").toLowerCase().includes(q);
    return matchesStatus && matchesQuery;
  });

  const selectedRequest = requests.find((r) => r.id === selectedReqId);

  const getTabBadge = (tabId) => {
    if (tabId === "Document Vault") return pendingDocsCount > 0 ? pendingDocsCount : vaultDocs.length;
    if (tabId === "Consultations") return upcomingConsultationsCount;
    if (tabId === "Service Filings") return activeRequestsCount;
    if (tabId === "Clients & Access") return clientDirectory.length;
    if (tabId === "Staff & Access") return staffMembers.length;
    return 0;
  };

  return (
    <div className="admin-shell">
      {/* Mobile Topbar */}
      <div className="admin-mobile-topbar">
        <div style={{ display: "flex", alignItems: "center", gap: "0.65rem" }}>
          <button
            type="button"
            className="mobile-menu-btn"
            style={{ background: "rgba(255,255,255,0.12)", color: "#FFFFFF", borderColor: "rgba(255,255,255,0.2)", display: "inline-flex" }}
            aria-label="Open admin navigation"
            onClick={() => setSidebarOpen(true)}
          >
            ☰
          </button>
          <div>
            <div style={{ fontSize: "0.68rem", color: "#C8A96B", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.08em" }}>
              QCS Command Centre
            </div>
            <div style={{ fontSize: "0.95rem", fontWeight: 700 }}>{activeTab}</div>
          </div>
        </div>
        <button
          type="button"
          className="btn-outline btn-sm"
          style={{ background: "transparent", color: "#FFFFFF", borderColor: "rgba(200,169,107,0.45)" }}
          onClick={handleManualSync}
        >
          {syncing ? "Syncing..." : "Sync"}
        </button>
      </div>

      {/* Mobile Backdrop */}
      <div
        className={`admin-sidebar-backdrop ${sidebarOpen ? "open" : ""}`}
        onClick={() => setSidebarOpen(false)}
      />

      {/* Executive Sidebar */}
      <aside className={`admin-sidebar ${sidebarOpen ? "open" : ""}`}>
        <div>
          <div className="admin-sidebar-header">
            <div>
              <div style={{ fontWeight: 800, color: "#C8A96B", fontSize: "0.72rem", letterSpacing: "0.1em", textTransform: "uppercase" }}>
                Queen Corporate Services Ltd
              </div>
              <div style={{ fontWeight: 800, color: "#FFFFFF", fontSize: "1.08rem", marginTop: "0.2rem" }}>
                QCS Command Centre
              </div>
            </div>
            <button
              type="button"
              className="admin-sidebar-close"
              aria-label="Close sidebar"
              onClick={() => setSidebarOpen(false)}
            >
              ✕
            </button>
          </div>

          {NAV_GROUPS.map((group) => (
            <div key={group.label} style={{ marginBottom: "0.45rem" }}>
              <div className="admin-nav-section-label">{group.label}</div>
              <nav className="admin-nav-list">
                {group.items.map((item) => {
                  const badge = getTabBadge(item.id);
                  return (
                    <button
                      key={item.id}
                      type="button"
                      className={`admin-nav-btn ${activeTab === item.id ? "active" : ""}`}
                      onClick={() => handleSelectNav(item.id)}
                    >
                      <span>{item.label}</span>
                      {badge > 0 && <span className="admin-nav-count">{badge}</span>}
                    </button>
                  );
                })}
              </nav>
            </div>
          ))}
        </div>

        <div style={{ borderTop: "1px solid rgba(255,255,255,0.12)", paddingTop: "1rem", marginTop: "1.25rem" }}>
          <div style={{ fontSize: "0.78rem", color: "#94A3B8", marginBottom: "0.75rem" }}>
            <strong style={{ color: "#FFFFFF", display: "block" }}>{adminUser?.fullName || "QCS Admin"}</strong>
            <span style={{ color: "#C8A96B", fontWeight: 700 }}>{currentStaffRole}</span>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="btn-outline"
            style={{ width: "100%", fontSize: "0.82rem", background: "rgba(255,255,255,0.06)", color: "#FFFFFF", borderColor: "rgba(200,169,107,0.45)" }}
          >
            Sign Out Securely
          </button>
        </div>
      </aside>

      {/* Main Executive Workspace */}
      <main className="admin-main">
        <div className="admin-topbar">
          <div>
            <span className="section-kicker" style={{ marginBottom: "0.2rem" }}>
              {currentStaffRole} • Live Operations
            </span>
            <h1 className="section-heading" style={{ fontSize: "clamp(1.35rem, 2.5vw, 1.75rem)", marginBottom: "0.15rem" }}>
              {activeTab}
            </h1>
            <p style={{ color: "#5A687D", fontSize: "0.88rem" }}>
              Structured oversight of client document vault, portal access controls, consultations, and statutory filings.
            </p>
          </div>
          <div style={{ display: "flex", gap: "0.6rem", flexWrap: "wrap" }}>
            <button type="button" onClick={handleManualSync} className="btn-outline btn-sm">
              {syncing ? "Refreshing..." : "↻ Refresh Data"}
            </button>
            <button
              type="button"
              onClick={() => handleSelectNav("Document Vault")}
              className="btn-primary btn-sm"
            >
              Inspect Vault ({vaultDocs.length})
            </button>
          </div>
        </div>

        {/* ================================================================
            1. EXECUTIVE OVERVIEW
        ================================================================ */}
        {activeTab === "Executive Overview" && (
          <div>
            <div className="kpi-grid">
              <div className="kpi-card" style={{ borderTop: "3px solid #10243A" }}>
                <div className="kpi-label">Clients &amp; Entities</div>
                <div className="kpi-value">{clientDirectory.length}</div>
                <div className="kpi-hint">{businesses.length} linked entities • {revokedClients.length} revoked</div>
              </div>
              <div className="kpi-card" style={{ borderTop: "3px solid #C8A96B" }}>
                <div className="kpi-label">Client Document Vault</div>
                <div className="kpi-value">{vaultDocs.length}</div>
                <div className="kpi-hint">{pendingDocsCount} awaiting QCS verification</div>
              </div>
              <div className="kpi-card" style={{ borderTop: "3px solid #315E9B" }}>
                <div className="kpi-label">Service Filings</div>
                <div className="kpi-value">{activeRequestsCount}</div>
                <div className="kpi-hint">{completedJobsCount} completed filings</div>
              </div>
              <div className="kpi-card" style={{ borderTop: "3px solid #15803D" }}>
                <div className="kpi-label">Upcoming Sessions</div>
                <div className="kpi-value">{upcomingConsultationsCount}</div>
                <div className="kpi-hint">
                  {isSuperAdmin ? `Revenue: ₦${totalRevenue.toLocaleString()}` : "Africa/Lagos (WAT)"}
                </div>
              </div>
            </div>

            <div className="grid-2" style={{ alignItems: "start" }}>
              <div className="card">
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "0.5rem", marginBottom: "0.85rem" }}>
                  <div>
                    <span className="card-tag" style={{ marginBottom: "0.25rem" }}>Client Vault Queue</span>
                    <h3 className="card-title" style={{ marginBottom: 0 }}>Recent Client Uploads</h3>
                  </div>
                  <button type="button" className="btn-outline btn-sm" onClick={() => handleSelectNav("Document Vault")}>
                    Open Full Vault →
                  </button>
                </div>

                {vaultDocs.length === 0 ? (
                  <p className="card-text" style={{ marginBottom: 0 }}>
                    No documents uploaded yet. Files uploaded by clients on their Client Dashboard appear here automatically.
                  </p>
                ) : (
                  <div style={{ display: "flex", flexDirection: "column", gap: "0.65rem" }}>
                    {vaultDocs.slice(0, 5).map((doc) => (
                      <div
                        key={doc.id}
                        style={{
                          padding: "0.8rem",
                          background: "#F8FAFC",
                          borderRadius: "8px",
                          border: "1px solid #E2E8F0",
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                          flexWrap: "wrap",
                          gap: "0.6rem"
                        }}
                      >
                        <div style={{ minWidth: 0, flex: "1 1 190px" }}>
                          <strong style={{ fontSize: "0.88rem", wordBreak: "break-word" }}>{doc.fileName}</strong>
                          <div style={{ fontSize: "0.78rem", color: "#5A687D" }}>
                            {doc.businessName || "Client Entity"} • {doc.clientEmail || "Client Vault"} • {doc.uploadDate}
                          </div>
                        </div>
                        <div style={{ display: "flex", alignItems: "center", gap: "0.45rem", flexWrap: "wrap" }}>
                          <span className={`status-badge ${doc.verifiedByQcs ? "badge-green" : "badge-yellow"}`}>
                            {doc.verifiedByQcs ? "Verified" : "Pending"}
                          </span>
                          <button type="button" className="btn-primary btn-sm" onClick={() => handleInspectDoc(doc)}>
                            Inspect
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="card">
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "0.5rem", marginBottom: "0.85rem" }}>
                  <div>
                    <span className="card-tag" style={{ marginBottom: "0.25rem" }}>Governance &amp; Audit</span>
                    <h3 className="card-title" style={{ marginBottom: 0 }}>Quick Actions &amp; Recent Activity</h3>
                  </div>
                </div>

                {isSuperAdmin && (
                  <div style={{ display: "flex", gap: "0.55rem", flexWrap: "wrap", marginBottom: "1rem" }}>
                    <button type="button" className="btn-outline btn-sm" onClick={() => handleSelectNav("Clients & Access")}>
                      Manage Client Access ({clientDirectory.length})
                    </button>
                    <button type="button" className="btn-outline btn-sm" onClick={() => handleSelectNav("Staff & Access")}>
                      Manage Staff Accounts ({staffMembers.length})
                    </button>
                  </div>
                )}

                {activities.length === 0 ? (
                  <p className="card-text" style={{ marginBottom: 0 }}>
                    Live audit trail for bookings, vault uploads, and portal access changes.
                  </p>
                ) : (
                  <ul style={{ listStyle: "none", display: "flex", flexDirection: "column", gap: "0.55rem" }}>
                    {activities.slice(0, 6).map((act) => (
                      <li
                        key={act.id}
                        style={{
                          padding: "0.65rem 0.8rem",
                          background: "#F8FAFC",
                          border: "1px solid #E2E8F0",
                          borderRadius: "8px",
                          display: "flex",
                          justifyContent: "space-between",
                          flexWrap: "wrap",
                          gap: "0.4rem",
                          fontSize: "0.83rem"
                        }}
                      >
                        <span>{act.text}</span>
                        <span style={{ color: "#5A687D", fontSize: "0.75rem" }}>{act.time}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ================================================================
            2. CLIENT DOCUMENT VAULT ACCESS
        ================================================================ */}
        {activeTab === "Document Vault" && (
          <div>
            <div className="kpi-sub-grid">
              <div className="kpi-card">
                <div className="kpi-label">Total Vault Files</div>
                <div className="kpi-value">{vaultDocs.length}</div>
                <div className="kpi-hint">Client uploads &amp; QCS certificates</div>
              </div>
              <div className="kpi-card">
                <div className="kpi-label">Pending Inspection</div>
                <div className="kpi-value" style={{ color: "#B45309" }}>{pendingDocsCount}</div>
                <div className="kpi-hint">Requires admin review</div>
              </div>
              <div className="kpi-card">
                <div className="kpi-label">QCS Verified</div>
                <div className="kpi-value" style={{ color: "#15803D" }}>{vaultDocs.length - pendingDocsCount}</div>
                <div className="kpi-hint">Approved statutory records</div>
              </div>
            </div>

            <div className="card" style={{ marginBottom: "1.5rem" }}>
              <div className="admin-toolbar">
                <input
                  type="text"
                  className="form-input admin-search-input"
                  placeholder="Search by document title, client email, entity, or category..."
                  value={vaultSearch}
                  onChange={(e) => setVaultSearch(e.target.value)}
                />
                <div className="admin-filter-pills">
                  {["All", "Pending Review", "QCS Verified"].map((pill) => (
                    <button
                      key={pill}
                      type="button"
                      className={`admin-filter-pill ${vaultFilter === pill ? "active" : ""}`}
                      onClick={() => setVaultFilter(pill)}
                    >
                      {pill}
                    </button>
                  ))}
                </div>
              </div>

              {filteredVaultDocs.length === 0 ? (
                <div style={{ padding: "1.25rem", background: "#F8FAFC", borderRadius: "8px", fontSize: "0.9rem", color: "#5A687D" }}>
                  No matching documents found. Whenever clients upload files in their Client Dashboard or during service intake, they appear here for inspection and verification.
                </div>
              ) : (
                <div className="data-table-wrap">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Document Title</th>
                        <th>Client &amp; Business</th>
                        <th>Category &amp; Uploader</th>
                        <th>Date / Expiry</th>
                        <th>Status</th>
                        <th>Inspect &amp; Verify</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredVaultDocs.map((doc) => (
                        <tr key={doc.id}>
                          <td>
                            <strong style={{ wordBreak: "break-word" }}>{doc.fileName}</strong>
                            {doc.reviewNote ? (
                              <div style={{ fontSize: "0.76rem", color: "#315E9B", marginTop: "0.15rem" }}>
                                Note: {doc.reviewNote}
                              </div>
                            ) : null}
                          </td>
                          <td>
                            <strong>{doc.businessName || doc.clientName || "Client Entity"}</strong>
                            <div style={{ fontSize: "0.78rem", color: "#5A687D" }}>{doc.clientEmail || "—"}</div>
                          </td>
                          <td>
                            {doc.category}
                            <div style={{ fontSize: "0.78rem", color: "#5A687D" }}>By: {doc.uploadedBy || "Client"}</div>
                          </td>
                          <td>
                            {doc.uploadDate}
                            {doc.expiryDate ? <div style={{ fontSize: "0.76rem", color: "#B45309" }}>Exp: {doc.expiryDate}</div> : null}
                          </td>
                          <td>
                            <span className={`status-badge ${doc.verifiedByQcs ? "badge-green" : "badge-yellow"}`}>
                              {doc.verifiedByQcs ? "QCS Verified" : "Pending Review"}
                            </span>
                          </td>
                          <td>
                            <div style={{ display: "flex", gap: "0.4rem", flexWrap: "wrap" }}>
                              <button
                                type="button"
                                className="btn-primary btn-sm"
                                onClick={() => handleInspectDoc(doc)}
                              >
                                Inspect
                              </button>
                              <button
                                type="button"
                                className="btn-outline btn-sm"
                                style={{
                                  color: doc.verifiedByQcs ? "#B45309" : "#15803D",
                                  borderColor: doc.verifiedByQcs ? "#FCD34D" : "#86EFAC"
                                }}
                                onClick={() => handleVerifyDoc(doc, !doc.verifiedByQcs, doc.reviewNote)}
                              >
                                {doc.verifiedByQcs ? "Unverify" : "Verify"}
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {!isSupportOfficer && (
              <div className="card">
                <h3 className="card-title">Publish Completed Certificate to Client Vault</h3>
                <p className="card-text">
                  Upload completed CAC certificates, TIN printouts, or SCUML clearances directly into a client&apos;s vault.
                </p>
                {vaultUploadFeedback && (
                  <div style={{ background: "#DCFCE7", color: "#15803D", padding: "0.7rem 0.9rem", borderRadius: "8px", fontSize: "0.86rem", fontWeight: 600, marginBottom: "1rem" }}>
                    {vaultUploadFeedback}
                  </div>
                )}
                <form onSubmit={handleAdminUploadDoc}>
                  <div className="grid-3">
                    <div className="form-group">
                      <label className="form-label">Select File *</label>
                      <input
                        type="file"
                        required
                        className="form-input"
                        onChange={handleAdminFilePick}
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Document Category *</label>
                      <select
                        className="form-select"
                        value={adminDocForm.category}
                        onChange={(e) => setAdminDocForm({ ...adminDocForm, category: e.target.value })}
                      >
                        <option value="Completed CAC Certificate">Completed CAC Certificate</option>
                        <option value="CAC Status Report & MEMART">CAC Status Report &amp; MEMART</option>
                        <option value="TIN / Tax Clearance Certificate">TIN / Tax Clearance Certificate</option>
                        <option value="SCUML / Regulatory Certificate">SCUML / Regulatory Certificate</option>
                        <option value="Trademark Certificate">Trademark Certificate</option>
                      </select>
                    </div>
                    <div className="form-group">
                      <label className="form-label">Business Name *</label>
                      <input
                        type="text"
                        required
                        className="form-input"
                        value={adminDocForm.businessName}
                        onChange={(e) => setAdminDocForm({ ...adminDocForm, businessName: e.target.value })}
                      />
                    </div>
                  </div>
                  <div className="grid-2">
                    <div className="form-group">
                      <label className="form-label">Client Email *</label>
                      <input
                        type="email"
                        required
                        className="form-input"
                        value={adminDocForm.clientEmail}
                        onChange={(e) => setAdminDocForm({ ...adminDocForm, clientEmail: e.target.value })}
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Expiry / Renewal Date (Optional)</label>
                      <input
                        type="date"
                        className="form-input"
                        value={adminDocForm.expiryDate}
                        onChange={(e) => setAdminDocForm({ ...adminDocForm, expiryDate: e.target.value })}
                      />
                    </div>
                  </div>
                  <button type="submit" className="btn-primary">
                    Publish Document to Client Vault
                  </button>
                </form>
              </div>
            )}
          </div>
        )}

        {/* ================================================================
            3. CONSULTATIONS
        ================================================================ */}
        {activeTab === "Consultations" && (
          <div>
            <div className="card" style={{ marginBottom: "1.5rem" }}>
              <h2 className="card-title">Consultation Bookings (Africa/Lagos Time Zone)</h2>
              <p className="card-text">
                Manage scheduled consultations, assign advisors, and cancel bookings to free slots immediately.
              </p>

              {consultations.length === 0 ? (
                <p className="card-text" style={{ marginBottom: 0 }}>No consultation bookings yet.</p>
              ) : (
                <div className="data-table-wrap">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Client &amp; Category</th>
                        <th>Date &amp; Slot (WAT)</th>
                        <th>Format</th>
                        <th>Assigned Consultant</th>
                        <th>Status / Cancel</th>
                      </tr>
                    </thead>
                    <tbody>
                      {consultations.map((c) => (
                        <tr key={c.id}>
                          <td>
                            <strong>{c.fullName}</strong> ({c.phone})
                            <div style={{ fontSize: "0.82rem", color: "#5A687D" }}>{c.category}</div>
                          </td>
                          <td>
                            <input
                              type="date"
                              className="form-input"
                              style={{ padding: "0.35rem", fontSize: "0.82rem", marginBottom: "0.3rem" }}
                              value={c.bookingDate}
                              onChange={(e) => updateConsultationField(c.id, "bookingDate", e.target.value)}
                            />
                            <select
                              className="form-select"
                              style={{ padding: "0.35rem", fontSize: "0.82rem" }}
                              value={c.timeSlot}
                              onChange={(e) => updateConsultationField(c.id, "timeSlot", e.target.value)}
                            >
                              {slots.map((s) => (
                                <option key={s} value={s}>{s}</option>
                              ))}
                            </select>
                          </td>
                          <td>{c.format}</td>
                          <td>
                            <select
                              className="form-select"
                              style={{ padding: "0.35rem", fontSize: "0.82rem" }}
                              value={c.assignedConsultant || VERIFIED_ADVISORS[0].name}
                              onChange={(e) => updateConsultationField(c.id, "assignedConsultant", e.target.value)}
                            >
                              {staffMembers.map((st) => (
                                <option key={st.id} value={st.fullName}>{st.fullName}</option>
                              ))}
                            </select>
                          </td>
                          <td>
                            <select
                              className="form-select"
                              style={{ padding: "0.35rem", fontSize: "0.82rem", marginBottom: "0.35rem" }}
                              value={c.status}
                              onChange={(e) => updateConsultationField(c.id, "status", e.target.value)}
                            >
                              {CONSULTATION_STATUSES.map((st) => (
                                <option key={st} value={st}>{st}</option>
                              ))}
                            </select>
                            {c.status !== "Cancelled" && (
                              <button
                                type="button"
                                className="btn-outline btn-sm"
                                style={{ width: "100%", color: "#B91C1C", borderColor: "#FCA5A5" }}
                                onClick={() => updateConsultationField(c.id, "status", "Cancelled")}
                              >
                                Cancel &amp; Free Slot
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            <div className="grid-2" style={{ alignItems: "start" }}>
              <div className="card">
                <h3 className="card-title">Disable / Enable Specific Date &amp; Time Slots</h3>
                <p className="card-text">
                  Select any upcoming date to block or re-open slots so clients cannot book unavailable windows.
                </p>
                <div className="form-group">
                  <label className="form-label">Select Date to Manage</label>
                  <input
                    type="date"
                    min={getLagosDateOffset(1)}
                    max={getLagosDateOffset(30)}
                    className="form-input"
                    value={manageSlotDate}
                    onChange={(e) => setManageSlotDate(e.target.value)}
                  />
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: "0.55rem" }}>
                  {slots.map((slot) => {
                    const bookedByClient = consultations.some(
                      (b) => b.bookingDate === manageSlotDate && b.timeSlot === slot && b.status !== "Cancelled"
                    );
                    const manuallyBlocked = blockedSlotKeys.includes(`${manageSlotDate}|${slot}`);
                    return (
                      <div
                        key={slot}
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                          flexWrap: "wrap",
                          gap: "0.5rem",
                          padding: "0.65rem 0.85rem",
                          border: "1px solid #E2E8F0",
                          borderRadius: "8px",
                          background: bookedByClient || manuallyBlocked ? "#F8FAFC" : "#FFFFFF"
                        }}
                      >
                        <div>
                          <strong>{slot}</strong>
                          <div style={{ fontSize: "0.78rem", color: bookedByClient ? "#B45309" : manuallyBlocked ? "#B91C1C" : "#15803D" }}>
                            {bookedByClient
                              ? "● Booked by Client (Locked)"
                              : manuallyBlocked
                              ? "● Manually Disabled"
                              : "● Open for Booking"}
                          </div>
                        </div>
                        {!bookedByClient && (
                          <button
                            type="button"
                            className="btn-outline btn-sm"
                            onClick={() => toggleDateSlotBlocked(manageSlotDate, slot)}
                          >
                            {manuallyBlocked ? "Enable Slot" : "Disable Slot"}
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {isSuperAdmin && (
                <div className="card">
                  <h3 className="card-title">Configure Standard Daily Time Windows (WAT)</h3>
                  <p className="card-text">Add or remove the standard time windows offered each day across the 30-day booking calendar.</p>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem", marginBottom: "1rem" }}>
                    {slots.map((slot) => (
                      <span key={slot} className="status-badge badge-blue" style={{ padding: "0.4rem 0.75rem" }}>
                        {slot}{" "}
                        <button
                          type="button"
                          onClick={() => handleRemoveSlot(slot)}
                          style={{ background: "none", border: "none", color: "#B91C1C", fontWeight: 800, cursor: "pointer", marginLeft: "0.35rem" }}
                        >
                          ✕
                        </button>
                      </span>
                    ))}
                  </div>
                  <form onSubmit={handleAddSlot} style={{ display: "flex", gap: "0.6rem", flexWrap: "wrap" }}>
                    <input
                      type="text"
                      className="form-input"
                      style={{ flex: "1 1 180px" }}
                      placeholder="e.g., 02:00 PM WAT"
                      value={newSlotInput}
                      onChange={(e) => setNewSlotInput(e.target.value)}
                    />
                    <button type="submit" className="btn-primary">Add Slot</button>
                  </form>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ================================================================
            4. SERVICE FILINGS & COMPLIANCE MATRIX
        ================================================================ */}
        {activeTab === "Service Filings" && (
          <div>
            <div className="card" style={{ marginBottom: "1.5rem" }}>
              <h2 className="card-title">Service Request Filings (7-Stage Workflow)</h2>
              <p className="card-text">
                Inspect client applications, assign staff, and update filing status.
              </p>

              {requests.length === 0 ? (
                <p className="card-text" style={{ marginBottom: 0 }}>No service requests submitted yet.</p>
              ) : (
                <div className="data-table-wrap">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Ref #</th>
                        <th>Service &amp; Client</th>
                        <th>Assigned Staff</th>
                        {isSuperAdmin && <th>Payment</th>}
                        <th>Workflow Status</th>
                        <th>Inspect</th>
                      </tr>
                    </thead>
                    <tbody>
                      {requests.map((req) => (
                        <tr key={req.id}>
                          <td><strong>{req.id}</strong><br /><span style={{ fontSize: "0.78rem", color: "#5A687D" }}>{req.createdAt}</span></td>
                          <td>
                            <strong>{req.serviceTitle}</strong>
                            <div style={{ fontSize: "0.82rem", color: "#5A687D" }}>
                              {req.applicantName} ({req.email})
                            </div>
                          </td>
                          <td>
                            <select
                              className="form-select"
                              style={{ padding: "0.4rem", fontSize: "0.82rem" }}
                              value={req.assignedStaff || "Unassigned"}
                              onChange={(e) => updateRequestField(req.id, "assignedStaff", e.target.value)}
                            >
                              <option value="Unassigned">Unassigned</option>
                              {staffMembers.map((st) => (
                                <option key={st.id} value={st.fullName}>{st.fullName}</option>
                              ))}
                            </select>
                          </td>
                          {isSuperAdmin && (
                            <td>
                              <select
                                className="form-select"
                                style={{ padding: "0.4rem", fontSize: "0.82rem" }}
                                value={req.paymentStatus || "Unpaid"}
                                onChange={(e) => updateRequestField(req.id, "paymentStatus", e.target.value)}
                              >
                                <option value="Unpaid">Unpaid</option>
                                <option value="Paid">Paid</option>
                                <option value="Part Paid">Part Paid</option>
                              </select>
                            </td>
                          )}
                          <td>
                            <select
                              className="form-select"
                              style={{ padding: "0.4rem", fontSize: "0.82rem" }}
                              value={req.status}
                              onChange={(e) => updateRequestField(req.id, "status", e.target.value)}
                            >
                              {REQUEST_STATUS_FLOW.map((st) => (
                                <option key={st.status} value={st.status}>{st.status}</option>
                              ))}
                            </select>
                          </td>
                          <td>
                            <button
                              type="button"
                              className="btn-primary btn-sm"
                              onClick={() => setSelectedReqId(req.id)}
                            >
                              Open
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {selectedRequest && (
              <div className="card" style={{ marginBottom: "1.5rem", border: "2px solid #10243A" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem" }}>
                  <div>
                    <span className="card-tag">Application Inspector • {selectedRequest.id}</span>
                    <h3 className="card-title" style={{ marginBottom: 0 }}>{selectedRequest.serviceTitle}</h3>
                  </div>
                  <button type="button" className="modal-close-btn" onClick={() => setSelectedReqId(null)}>✕</button>
                </div>

                <div className="grid-2">
                  <div>
                    <p><strong>Client Name:</strong> {selectedRequest.applicantName}</p>
                    <p><strong>Email / Phone:</strong> {selectedRequest.email} • {selectedRequest.phone}</p>
                    <p><strong>Entity / RC:</strong> {selectedRequest.existingBusiness}</p>
                    <div style={{ background: "#F8FAFC", padding: "0.85rem", borderRadius: "8px", marginTop: "0.75rem", fontSize: "0.85rem" }}>
                      <strong>Submitted Form Details:</strong>
                      <pre style={{ whiteSpace: "pre-wrap", wordBreak: "break-word", fontFamily: "inherit", marginTop: "0.35rem" }}>
                        {JSON.stringify(selectedRequest.details, null, 2)}
                      </pre>
                    </div>
                  </div>
                  <div>
                    <div className="form-group">
                      <label className="form-label">Internal Staff Notes (Private to QCS)</label>
                      <textarea
                        rows={2}
                        className="form-textarea"
                        value={selectedRequest.internalNotes || ""}
                        onChange={(e) => updateRequestField(selectedRequest.id, "internalNotes", e.target.value)}
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Client-Facing Status Update Message</label>
                      <textarea
                        rows={2}
                        className="form-textarea"
                        value={selectedRequest.clientUpdateNote || ""}
                        onChange={(e) => updateRequestField(selectedRequest.id, "clientUpdateNote", e.target.value)}
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}

            {!isSupportOfficer && businesses.length > 0 && (
              <div className="card">
                <h3 className="card-title">Entity Compliance Monitoring Matrix</h3>
                <div className="data-table-wrap">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Business Entity</th>
                        <th>CAC Annual Returns</th>
                        <th>TIN Status</th>
                        <th>VAT</th>
                        <th>TCC</th>
                        <th>SCUML</th>
                      </tr>
                    </thead>
                    <tbody>
                      {businesses.map((biz) => (
                        <tr key={biz.id}>
                          <td><strong>{biz.name}</strong><br /><span style={{ fontSize: "0.78rem" }}>{biz.rc}</span></td>
                          <td>
                            <select className="form-select" value={biz.annualReturns} onChange={(e) => updateBusinessCompliance(biz.id, "annualReturns", e.target.value)}>
                              <option value="Current (QCS Verified)">Current (QCS Verified)</option>
                              <option value="Due">Due</option>
                              <option value="Overdue">Overdue</option>
                              <option value="Unverified (Client Declared)">Unverified (Client Declared)</option>
                            </select>
                          </td>
                          <td>
                            <select className="form-select" value={biz.tin} onChange={(e) => updateBusinessCompliance(biz.id, "tin", e.target.value)}>
                              <option value="Verified">Verified</option>
                              <option value="Unverified">Unverified</option>
                            </select>
                          </td>
                          <td>
                            <select className="form-select" value={biz.vat} onChange={(e) => updateBusinessCompliance(biz.id, "vat", e.target.value)}>
                              <option value="Applicable">Applicable</option>
                              <option value="Not applicable">Not applicable</option>
                              <option value="Under review">Under review</option>
                            </select>
                          </td>
                          <td>
                            <select className="form-select" value={biz.tcc} onChange={(e) => updateBusinessCompliance(biz.id, "tcc", e.target.value)}>
                              <option value="Current">Current</option>
                              <option value="Expired">Expired</option>
                              <option value="Not available">Not available</option>
                            </select>
                          </td>
                          <td>
                            <select className="form-select" value={biz.scuml} onChange={(e) => updateBusinessCompliance(biz.id, "scuml", e.target.value)}>
                              <option value="Applicable">Applicable</option>
                              <option value="Not applicable">Not applicable</option>
                              <option value="Unverified">Unverified</option>
                            </select>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ================================================================
            5. CLIENTS & PORTAL ACCESS CONTROL
        ================================================================ */}
        {activeTab === "Clients & Access" && (
          <div>
            <div className="card" style={{ marginBottom: "1.5rem" }}>
              <div className="admin-toolbar">
                <div>
                  <h2 className="card-title" style={{ marginBottom: "0.25rem" }}>Client Directory &amp; Access Control</h2>
                  <p className="card-text" style={{ marginBottom: 0 }}>
                    View all registered clients, inspect linked entities, and revoke or restore client portal access immediately.
                  </p>
                </div>
                <input
                  type="text"
                  className="form-input admin-search-input"
                  placeholder="Search clients by name, email, or business..."
                  value={clientSearch}
                  onChange={(e) => setClientSearch(e.target.value)}
                />
              </div>

              {filteredClients.length === 0 ? (
                <p className="card-text" style={{ marginBottom: 0 }}>No client profiles recorded yet.</p>
              ) : (
                <div className="data-table-wrap">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Client Name</th>
                        <th>Email &amp; Phone</th>
                        <th>Linked Businesses</th>
                        <th>Portal Access</th>
                        {isSuperAdmin && <th>Access Control</th>}
                      </tr>
                    </thead>
                    <tbody>
                      {filteredClients.map((client) => (
                        <tr key={client.email}>
                          <td>
                            <strong>{client.fullName}</strong>
                            <div style={{ fontSize: "0.75rem", color: "#5A687D" }}>{client.source}</div>
                          </td>
                          <td>
                            {client.email}
                            <div style={{ fontSize: "0.78rem", color: "#5A687D" }}>{client.phone}</div>
                          </td>
                          <td>{client.businessesLabel}</td>
                          <td>
                            <span className={`status-badge ${client.isRevoked ? "badge-red" : "badge-green"}`}>
                              {client.isRevoked ? "Access Revoked" : "Active Access"}
                            </span>
                          </td>
                          {isSuperAdmin && (
                            <td>
                              <button
                                type="button"
                                className="btn-outline btn-sm"
                                style={{
                                  color: client.isRevoked ? "#15803D" : "#B91C1C",
                                  borderColor: client.isRevoked ? "#86EFAC" : "#FCA5A5"
                                }}
                                onClick={() => handleToggleClientAccess(client)}
                              >
                                {client.isRevoked ? "Restore Client Access" : "Revoke Client Access"}
                              </button>
                            </td>
                          )}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            <div className="card">
              <h3 className="card-title">Contact Enquiries Inbox ({enquiries.length})</h3>
              {enquiries.length === 0 ? (
                <p className="card-text" style={{ marginBottom: 0 }}>No contact enquiry messages yet.</p>
              ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
                  {enquiries.map((enq) => (
                    <div key={enq.id} style={{ padding: "0.85rem", border: "1px solid #E2E8F0", borderRadius: "8px" }}>
                      <strong>{enq.name}</strong> ({enq.email}) — <span style={{ fontSize: "0.8rem", color: "#5A687D" }}>{enq.createdAt}</span>
                      <p style={{ marginTop: "0.3rem", fontSize: "0.9rem", marginBottom: 0 }}>{enq.message}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* ================================================================
            6. STAFF ACCOUNTS & ACCESS CONTROL
        ================================================================ */}
        {activeTab === "Staff & Access" && isSuperAdmin && (
          <div>
            {staffFeedback && (
              <div
                style={{
                  padding: "0.85rem 1rem",
                  borderRadius: "10px",
                  marginBottom: "1.25rem",
                  fontSize: "0.88rem",
                  fontWeight: 600,
                  background: staffFeedback.type === "error" ? "#FEF2F2" : "#DCFCE7",
                  color: staffFeedback.type === "error" ? "#B91C1C" : "#15803D",
                  border: `1px solid ${staffFeedback.type === "error" ? "#FECACA" : "#86EFAC"}`
                }}
              >
                {staffFeedback.text}
              </div>
            )}

            <div className="grid-2" style={{ alignItems: "start" }}>
              <div className="card">
                <h2 className="card-title">Staff Accounts &amp; Portal Access Control</h2>
                <p className="card-text">
                  Revoke or restore portal access for staff members immediately, update login passwords, or remove accounts.
                </p>

                <div style={{ display: "flex", flexDirection: "column", gap: "0.85rem", marginBottom: "1.5rem" }}>
                  {staffMembers.map((st) => {
                    const isRevoked = st.active === false || st.revoked;
                    const isCurrentAdmin =
                      (st.email || "").toLowerCase() === (adminUser?.email || "").toLowerCase();
                    return (
                      <div
                        key={st.id}
                        style={{
                          padding: "1rem",
                          border: "1px solid #E2E8F0",
                          borderRadius: "10px",
                          background: isRevoked ? "#FEF2F2" : "#FFFFFF"
                        }}
                      >
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "0.5rem", flexWrap: "wrap" }}>
                          <div>
                            <strong>{st.fullName}</strong>
                            <span className="status-badge badge-blue" style={{ marginLeft: "0.5rem" }}>{st.role}</span>
                          </div>
                          <span className={`status-badge ${isRevoked ? "badge-red" : "badge-green"}`}>
                            {isRevoked ? "Access Revoked" : "Active Access"}
                          </span>
                        </div>

                        <div style={{ fontSize: "0.82rem", color: "#5A687D", marginTop: "0.35rem" }}>
                          Email: <strong>{st.email}</strong> • Specialty: {st.specialty || "General Advisory"}
                        </div>

                        {!isCurrentAdmin && st.role !== "Super Admin" && (
                          <>
                            <div style={{ display: "flex", gap: "0.5rem", alignItems: "center", flexWrap: "wrap", marginTop: "0.7rem" }}>
                              <input
                                type="text"
                                className="form-input"
                                style={{ flex: "1 1 170px", padding: "0.4rem 0.65rem", fontSize: "0.82rem" }}
                                placeholder="Set / reset login password (min 6 chars)..."
                                value={passwordEditMap[st.id] ?? st.tempPassword ?? ""}
                                onChange={(e) =>
                                  setPasswordEditMap((prev) => ({ ...prev, [st.id]: e.target.value }))
                                }
                              />
                              <button
                                type="button"
                                className="btn-outline btn-sm"
                                onClick={() => handleSaveStaffPassword(st)}
                              >
                                Save Password
                              </button>
                            </div>

                            <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap", marginTop: "0.65rem" }}>
                              <button
                                type="button"
                                className="btn-outline btn-sm"
                                style={{
                                  color: isRevoked ? "#15803D" : "#B91C1C",
                                  borderColor: isRevoked ? "#86EFAC" : "#FCA5A5"
                                }}
                                onClick={() => handleToggleStaffAccess(st)}
                              >
                                {isRevoked ? "Restore Staff Access" : "Revoke Staff Access"}
                              </button>
                              <button
                                type="button"
                                className="btn-outline btn-sm"
                                onClick={() => handleRemoveStaffAccount(st)}
                              >
                                Delete Staff
                              </button>
                            </div>
                          </>
                        )}
                      </div>
                    );
                  })}
                </div>

                <h4 style={{ marginBottom: "0.5rem" }}>Role Permission Summary</h4>
                <ul style={{ fontSize: "0.83rem", color: "#5A687D", paddingLeft: "1.1rem" }}>
                  {STAFF_ROLES.map((r) => (
                    <li key={r.role} style={{ marginBottom: "0.35rem" }}>
                      <strong>{r.role}:</strong> {r.permissions}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="card">
                <h3 className="card-title">Create Sub-Admin or Consultant Account</h3>
                <p className="card-text">
                  New staff accounts are stored directly in the database and can sign in immediately on <code>/admin-login</code> or <code>/login</code> using their work email and password.
                </p>
                <form onSubmit={handleOnboardStaff}>
                  <div className="form-group">
                    <label className="form-label">Staff / Consultant Full Name *</label>
                    <input
                      type="text"
                      required
                      className="form-input"
                      value={newStaffForm.fullName}
                      onChange={(e) => setNewStaffForm({ ...newStaffForm, fullName: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Work Email Address *</label>
                    <input
                      type="email"
                      required
                      className="form-input"
                      placeholder="consultant@ashcombe.ng"
                      value={newStaffForm.email}
                      onChange={(e) => setNewStaffForm({ ...newStaffForm, email: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Assign Role *</label>
                    <select
                      className="form-select"
                      value={newStaffForm.role}
                      onChange={(e) => setNewStaffForm({ ...newStaffForm, role: e.target.value })}
                    >
                      {STAFF_ROLES.map((r) => (
                        <option key={r.role} value={r.role}>{r.role}</option>
                      ))}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Practice Area / Specialty</label>
                    <input
                      type="text"
                      className="form-input"
                      value={newStaffForm.specialty}
                      onChange={(e) => setNewStaffForm({ ...newStaffForm, specialty: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Login Password *</label>
                    <input
                      type="text"
                      required
                      minLength={6}
                      className="form-input"
                      placeholder="Minimum 6 characters"
                      value={newStaffForm.tempPassword}
                      onChange={(e) => setNewStaffForm({ ...newStaffForm, tempPassword: e.target.value })}
                    />
                  </div>
                  <button type="submit" disabled={creatingStaff} className="btn-primary" style={{ width: "100%" }}>
                    {creatingStaff ? "Creating Staff Account..." : "Create Staff Account"}
                  </button>
                </form>
              </div>
            </div>
          </div>
        )}

        {/* ================================================================
            7. SERVICES & PRICING
        ================================================================ */}
        {activeTab === "Services & Pricing" && !isSupportOfficer && (
          <div>
            <div className="card" style={{ marginBottom: "1.5rem" }}>
              <h2 className="card-title">
                {isSuperAdmin ? "Service Catalogue & Dynamic Price Editor" : "Service Catalogue (Read-Only)"}
              </h2>
              <p className="card-text">
                {isSuperAdmin
                  ? "Update service prices, toggle Active/Inactive status, or add new services."
                  : "View current QCS service fees and timelines."}
              </p>
              <div className="data-table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Service Name</th>
                      <th>Category</th>
                      <th>Price (₦)</th>
                      <th>Est. Period</th>
                      <th>Status</th>
                      {isSuperAdmin && <th>Action</th>}
                    </tr>
                  </thead>
                  <tbody>
                    {services.map((srv) => (
                      <tr key={srv.slug}>
                        <td><strong>{srv.title}</strong></td>
                        <td>{srv.category || srv.stage}</td>
                        <td>
                          {isSuperAdmin ? (
                            <input
                              type="number"
                              className="form-input"
                              style={{ width: "130px", padding: "0.4rem" }}
                              value={srv.price || 0}
                              onChange={(e) => handleUpdateServicePrice(srv.slug, e.target.value)}
                            />
                          ) : (
                            <strong>₦{Number(srv.price || 0).toLocaleString()}</strong>
                          )}
                        </td>
                        <td>{srv.estimatedPeriod || "3–7 Days"}</td>
                        <td>
                          <span className={`status-badge ${srv.active !== false ? "badge-green" : "badge-red"}`}>
                            {srv.active !== false ? "Active" : "Inactive"}
                          </span>
                        </td>
                        {isSuperAdmin && (
                          <td>
                            <button
                              type="button"
                              className="btn-outline btn-sm"
                              onClick={() => handleToggleServiceActive(srv.slug)}
                            >
                              {srv.active !== false ? "Deactivate" : "Activate"}
                            </button>
                          </td>
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {isSuperAdmin && (
              <div className="grid-2" style={{ alignItems: "start" }}>
                <div className="card">
                  <h3 className="card-title">Add New Corporate / Regulatory Service</h3>
                  <form onSubmit={handleCreateService}>
                    <div className="form-group">
                      <label className="form-label">Service Name *</label>
                      <input
                        type="text"
                        required
                        className="form-input"
                        value={newServiceForm.title}
                        onChange={(e) => setNewServiceForm({ ...newServiceForm, title: e.target.value })}
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Category *</label>
                      <select
                        className="form-select"
                        value={newServiceForm.category}
                        onChange={(e) => setNewServiceForm({ ...newServiceForm, category: e.target.value })}
                      >
                        {SERVICE_CATEGORIES.map((cat) => (
                          <option key={cat} value={cat}>{cat}</option>
                        ))}
                      </select>
                    </div>
                    <div className="grid-2">
                      <div className="form-group">
                        <label className="form-label">Price (₦) *</label>
                        <input
                          type="number"
                          required
                          className="form-input"
                          value={newServiceForm.price}
                          onChange={(e) => setNewServiceForm({ ...newServiceForm, price: e.target.value })}
                        />
                      </div>
                      <div className="form-group">
                        <label className="form-label">Est. Processing Period</label>
                        <input
                          type="text"
                          className="form-input"
                          value={newServiceForm.estimatedPeriod}
                          onChange={(e) => setNewServiceForm({ ...newServiceForm, estimatedPeriod: e.target.value })}
                        />
                      </div>
                    </div>
                    <div className="form-group">
                      <label className="form-label">Service Description *</label>
                      <textarea
                        rows={2}
                        required
                        className="form-textarea"
                        value={newServiceForm.summary}
                        onChange={(e) => setNewServiceForm({ ...newServiceForm, summary: e.target.value })}
                      />
                    </div>
                    <button type="submit" className="btn-primary" style={{ width: "100%" }}>
                      Publish Service to Catalogue
                    </button>
                  </form>
                </div>

                <div className="card">
                  <h3 className="card-title">Record Client Payment (Total: ₦{totalRevenue.toLocaleString()})</h3>
                  <form onSubmit={handleRecordPayment}>
                    <div className="form-group">
                      <label className="form-label">Client Name *</label>
                      <input type="text" required className="form-input" value={newPaymentForm.clientName} onChange={(e) => setNewPaymentForm({ ...newPaymentForm, clientName: e.target.value })} />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Service / Filing Title *</label>
                      <input type="text" required className="form-input" value={newPaymentForm.serviceTitle} onChange={(e) => setNewPaymentForm({ ...newPaymentForm, serviceTitle: e.target.value })} />
                    </div>
                    <div className="grid-2">
                      <div className="form-group">
                        <label className="form-label">Amount Paid (₦) *</label>
                        <input type="number" required className="form-input" value={newPaymentForm.amount} onChange={(e) => setNewPaymentForm({ ...newPaymentForm, amount: e.target.value })} />
                      </div>
                      <div className="form-group">
                        <label className="form-label">Payment Reference</label>
                        <input type="text" className="form-input" placeholder="PSK-..." value={newPaymentForm.reference} onChange={(e) => setNewPaymentForm({ ...newPaymentForm, reference: e.target.value })} />
                      </div>
                    </div>
                    <button type="submit" className="btn-primary" style={{ width: "100%" }}>Record Payment</button>
                  </form>
                </div>
              </div>
            )}
          </div>
        )}
      </main>

      <DocumentPreviewModal
        key={inspectedDoc?.id || "closed"}
        doc={inspectedDoc}
        loadingFile={loadingInspectedFile}
        onClose={() => setInspectedDoc(null)}
        canVerify={true}
        onVerifyToggle={handleVerifyDoc}
      />
    </div>
  );
}
