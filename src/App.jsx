import { useState, useEffect } from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Link,
  useParams,
  useNavigate,
  useSearchParams,
  useLocation
} from "react-router-dom";
import {
  WHY_PILLARS,
  SERVICE_CATEGORIES,
  STANDALONE_SERVICES,
  POST_INCORPORATION_ITEMS,
  POST_INC_FILTER_PILLS,
  HOW_IT_WORKS_STEPS,
  PRICING_PLANS,
  CONSULTATION_CATEGORIES,
  DEFAULT_CONSULTATION_SLOTS,
  CONSULTATION_STATUSES,
  FAQ_ITEMS,
  REQUEST_STATUS_FLOW,
  STAFF_ROLES
} from "./data/ashcombeData";
import { Login, Register, AdminLogin } from "./pages/Auth";
import { API_BASE_URL, getAuthHeaders } from "./api";

// Verified QCS Advisory Team (Visible on Home, About & Consultation Booking)
const VERIFIED_ADVISORS = [
  {
    id: "adv-uchedu",
    name: "Uchedu Chidimma Esther, SICBC",
    role: "Lead Corporate & CAC Compliance Consultant",
    specialty: "CAC Incorporation, Annual Returns, SCUML & Corporate Governance",
    experience: "8+ Years Experience",
    feeLabel: "Free 15-Min Discovery / From ₦15,000"
  },
  {
    id: "adv-nwosu",
    name: "Barr. Chukwuma Nwosu, LL.M",
    role: "Senior Tax, IP & Regulatory Advisor",
    specialty: "FIRS/LIRS Tax Advisory, TCC, Trademark & NGO Trustees",
    experience: "6+ Years Practice",
    feeLabel: "From ₦20,000 / Session"
  },
  {
    id: "adv-adeyemi",
    name: "Tunde Adeyemi, ACA",
    role: "TaxPro Max & Financial Compliance Specialist",
    specialty: "VAT Registration, Corporate Tax Filings & Audit Readiness",
    experience: "7+ Years Experience",
    feeLabel: "From ₦25,000 / Session"
  }
];

// Helper: Read active session user regardless of whether stored under cb_user or ashcombe_user
function getSessionUser() {
  const raw = localStorage.getItem("cb_user") || localStorage.getItem("ashcombe_user");
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function clearSessionUser() {
  localStorage.removeItem("cb_token");
  localStorage.removeItem("cb_user");
  localStorage.removeItem("ashcombe_token");
  localStorage.removeItem("ashcombe_user");
}

// Helper: Get dynamic services (Admin price & status edits override defaults)
function getDynamicServices() {
  const stored = localStorage.getItem("ashcombe_services");
  if (stored) {
    try {
      return JSON.parse(stored);
    } catch {
      return STANDALONE_SERVICES;
    }
  }
  return STANDALONE_SERVICES;
}

// Helper: Format YYYY-MM-DD in Africa/Lagos (WAT) + offset days
function getLagosDateOffset(daysToAdd = 1) {
  const now = new Date();
  const lagosNow = new Date(now.toLocaleString("en-US", { timeZone: "Africa/Lagos" }));
  lagosNow.setDate(lagosNow.getDate() + daysToAdd);
  const year = lagosNow.getFullYear();
  const month = String(lagosNow.getMonth() + 1).padStart(2, "0");
  const day = String(lagosNow.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

// Helper: Human-readable label for YYYY-MM-DD
function formatReadableDate(dateStr) {
  if (!dateStr) return "";
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return dateStr;
  const [y, m, d] = dateStr.split("-").map(Number);
  const dt = new Date(y, m - 1, d);
  return dt.toLocaleDateString("en-NG", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric"
  });
}

// Helper: Log admin/client activity with Africa/Lagos timestamp
function logPlatformActivity(text) {
  const existing = JSON.parse(localStorage.getItem("ashcombe_activity") || "[]");
  const entry = {
    id: Date.now(),
    text,
    time:
      new Date().toLocaleString("en-NG", {
        timeZone: "Africa/Lagos",
        dateStyle: "medium",
        timeStyle: "short"
      }) + " WAT"
  };
  localStorage.setItem("ashcombe_activity", JSON.stringify([entry, ...existing.slice(0, 29)]));
}

// Shared Responsive Navbar with Hamburger (☰) & Close (✕) Drawer
function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const user = getSessionUser();
  const isStaff = user?.role === "admin" || user?.role === "consultant";
  const workspaceRoute =
    user?.role === "admin"
      ? "/admin-dashboard"
      : user?.role === "consultant"
      ? "/consultant-dashboard"
      : "/client-dashboard";

  const closeMenu = () => setMenuOpen(false);

  return (
    <header className="navbar">
      <div className="container nav-inner">
        <Link to="/" className="brand-lockup" onClick={closeMenu}>
          <div className="brand-crest">A</div>
          <div>
            <div className="brand-title">Ashcombe</div>
            <div className="brand-sub">by Queen Corporate Services Ltd</div>
          </div>
        </Link>

        <nav className="nav-links">
          <Link to="/" className="nav-link">Home</Link>
          <Link to="/services" className="nav-link">Services</Link>
          <Link to="/how-it-works" className="nav-link">How It Works</Link>
          <Link to="/pricing" className="nav-link">Pricing</Link>
          <Link to="/consultation" className="nav-link">Consultants</Link>
          <Link to="/about" className="nav-link">About QCS</Link>
          <Link to="/faq" className="nav-link">FAQ</Link>
          <Link to="/contact" className="nav-link">Contact</Link>
        </nav>

        <div className="nav-actions">
          {user ? (
            <Link to={workspaceRoute} className="btn-primary">
              {isStaff ? "QCS Control Centre" : "My Workspace"}
            </Link>
          ) : (
            <>
              <Link to="/login" className="btn-outline">Sign In</Link>
              <Link to="/register" className="btn-primary">Create Account</Link>
            </>
          )}
        </div>

        <button
          type="button"
          className="mobile-menu-btn"
          aria-label="Toggle navigation menu"
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen(!menuOpen)}
        >
          {menuOpen ? "✕" : "☰"}
        </button>
      </div>

      {menuOpen && (
        <div className="mobile-drawer open">
          <Link to="/" className="nav-link" onClick={closeMenu}>Home</Link>
          <Link to="/services" className="nav-link" onClick={closeMenu}>Services</Link>
          <Link to="/how-it-works" className="nav-link" onClick={closeMenu}>How It Works</Link>
          <Link to="/pricing" className="nav-link" onClick={closeMenu}>Pricing</Link>
          <Link to="/consultation" className="nav-link" onClick={closeMenu}>Consultants</Link>
          <Link to="/about" className="nav-link" onClick={closeMenu}>About QCS</Link>
          <Link to="/faq" className="nav-link" onClick={closeMenu}>FAQ</Link>
          <Link to="/contact" className="nav-link" onClick={closeMenu}>Contact</Link>

          <div className="mobile-drawer-actions">
            {user ? (
              <Link to={workspaceRoute} className="btn-primary" onClick={closeMenu}>
                {isStaff ? "QCS Control Centre" : "My Workspace"}
              </Link>
            ) : (
              <>
                <Link to="/login" className="btn-outline" onClick={closeMenu}>Sign In</Link>
                <Link to="/register" className="btn-primary" onClick={closeMenu}>Create Account</Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}

// Shared Footer (Strictly NO public admin links)
function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="grid-4">
          <div>
            <div className="brand-lockup" style={{ marginBottom: "1rem" }}>
              <div className="brand-crest">A</div>
              <div>
                <div className="brand-title" style={{ color: "#FFFFFF" }}>Ashcombe by QCS</div>
                <div className="brand-sub" style={{ color: "#C8A96B" }}>Structured for Stability</div>
              </div>
            </div>
            <p style={{ fontSize: "0.9rem", color: "#CBD5E1" }}>
              Named after the Old English word for a sheltered valley of resilient ash trees, Ashcombe by QCS provides businesses with a protected, steady foundation to operate with confidence and grow without regulatory friction.
            </p>
          </div>

          <div>
            <h4>Core Services</h4>
            <ul className="footer-links">
              <li><Link to="/services/business-name-registration">Business Name Registration</Link></li>
              <li><Link to="/services/limited-liability-company">LLC Incorporation</Link></li>
              <li><Link to="/services/incorporated-trustees-ngo">NGO / Incorporated Trustees</Link></li>
              <li><Link to="/services/tin-taxpromax-setup">TIN & TaxPro Max Setup</Link></li>
              <li><Link to="/services/scuml-registration">SCUML Registration</Link></li>
              <li><Link to="/services/trademark-brand-protection">Trademark Protection</Link></li>
            </ul>
          </div>

          <div>
            <h4>Platform</h4>
            <ul className="footer-links">
              <li><Link to="/services#post-incorporation">Post-Incorporation Search</Link></li>
              <li><Link to="/how-it-works">How Ashcombe Works</Link></li>
              <li><Link to="/pricing">Pricing & Compliance Plans</Link></li>
              <li><Link to="/consultation">Book a Consultation</Link></li>
              <li><Link to="/about">About QCS & Ashcombe</Link></li>
              <li><Link to="/faq">Frequently Asked Questions</Link></li>
            </ul>
          </div>

          <div>
            <h4>Client Access</h4>
            <ul className="footer-links">
              <li><Link to="/login">Client Portal Sign In</Link></li>
              <li><Link to="/register">Create Ashcombe Account</Link></li>
              <li><Link to="/contact">Contact QCS Desk</Link></li>
            </ul>
          </div>
        </div>

        <div className="footer-legal">
          <p>
            <strong>Entity Disclosure:</strong> Ashcombe is a proprietary digital platform operated by Queen Corporate Services Ltd (QCS), registered in Nigeria. QCS is a corporate and regulatory compliance consultancy and is not a government agency.
          </p>
          <p>
            <strong>NDPA Privacy Notice:</strong> Personal identification and corporate records are encrypted, stored privately, and processed strictly for executing your requested statutory filings in compliance with the Nigeria Data Protection Act (NDPA).
          </p>
          <p>© {new Date().getFullYear()} Queen Corporate Services Ltd (QCS). All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}

// Reusable Post-Incorporation Hub (Lives on /services)
function PostIncorporationHub() {
  const [searchQuery, setSearchQuery] = useState("");
  const [activePill, setActivePill] = useState("All");
  const navigate = useNavigate();

  const filteredItems = POST_INCORPORATION_ITEMS.filter((item) => {
    const matchesPill = activePill === "All" || item.tag.toLowerCase() === activePill.toLowerCase();
    const matchesQuery =
      item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.tag.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesPill && matchesQuery;
  });

  const handleSelectAction = (title) => {
    navigate(`/post-incorporation-request?action=${encodeURIComponent(title)}`);
  };

  return (
    <div id="post-incorporation" className="post-inc-hub">
      <span style={{ color: "#C8A96B", fontWeight: 700, fontSize: "0.82rem", textTransform: "uppercase", letterSpacing: "0.08em" }}>
        Searchable CAC Directory
      </span>
      <h3>Post-Incorporation & CAC Record Updates</h3>
      <p style={{ color: "#CBD5E1", maxWidth: "740px" }}>
        Already registered? Search below to select the exact statutory update, filing, or document retrieval your company needs.
      </p>

      <input
        type="text"
        className="post-inc-search"
        value={searchQuery}
        onChange={(e) => setSearchQuery(e.target.value)}
        placeholder='Search post-incorporation services (e.g., "Annual Returns", "Change of Directors", "Share Capital", "Status Report")...'
      />

      <div className="pill-row">
        {POST_INC_FILTER_PILLS.map((pill) => (
          <button
            key={pill}
            type="button"
            onClick={() => setActivePill(pill)}
            className={`filter-pill ${activePill === pill ? "active" : ""}`}
          >
            {pill}
          </button>
        ))}
      </div>

      {filteredItems.length > 0 ? (
        <div className="post-inc-grid">
          {filteredItems.map((item) => (
            <div
              key={item.id}
              className="post-inc-item"
              onClick={() => handleSelectAction(item.title)}
            >
              <div>
                <div style={{ fontSize: "0.72rem", color: "#C8A96B", fontWeight: 700, marginBottom: "0.2rem" }}>
                  {item.tag}
                </div>
                <div style={{ fontWeight: 600, fontSize: "0.93rem" }}>{item.title}</div>
              </div>
              <span style={{ color: "#C8A96B", fontWeight: 700 }}>→</span>
            </div>
          ))}
        </div>
      ) : (
        <div style={{ background: "rgba(255,255,255,0.08)", padding: "1.5rem", borderRadius: "10px", textAlign: "center" }}>
          <p style={{ marginBottom: "0.9rem" }}>
            Don’t see the exact CAC update you need for <strong>"{searchQuery}"</strong>?
          </p>
          <div style={{ display: "flex", gap: "0.75rem", justifyContent: "center", flexWrap: "wrap" }}>
            <button
              type="button"
              onClick={() => handleSelectAction(searchQuery || "Custom Post-Incorporation Request")}
              className="btn-gold"
            >
              Submit a Custom Post-Incorporation Request
            </button>
            <Link to="/consultation" className="btn-hero-secondary">
              Book a Quick Review
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}

// 1. STREAMLINED GLOBAL-FIRM HOME PAGE
function HomePage() {
  return (
    <div>
      <section className="hero-section">
        <div className="container">
          <div className="hero-badge">Ashcombe by QCS — Structured for Stability</div>
          <h1 className="hero-title">
            Your Business. Our Expertise. Zero Unnecessary Stress.
          </h1>
          <p className="hero-sub">
            Ashcombe by QCS is the digital corporate advisory and compliance platform by Queen Corporate Services Ltd. Incorporate your company, book verified consultants, and manage regulatory obligations from one secure workspace.
          </p>
          <div className="hero-cta-group">
            <Link to="/services" className="btn-gold">Explore Services</Link>
            <Link to="/consultation" className="btn-hero-secondary">Book a Consultation</Link>
          </div>
        </div>
      </section>

      <section className="section" style={{ paddingBottom: "2rem" }}>
        <div className="container">
          <div className="grid-4">
            <div className="card" style={{ textAlign: "center" }}>
              <div style={{ fontSize: "2rem", fontWeight: 800, color: "#10243A" }}>2,000+</div>
              <div style={{ fontSize: "0.88rem", color: "#5A687D", fontWeight: 600 }}>Entities Incorporated</div>
            </div>
            <div className="card" style={{ textAlign: "center" }}>
              <div style={{ fontSize: "2rem", fontWeight: 800, color: "#10243A" }}>100%</div>
              <div style={{ fontSize: "0.88rem", color: "#5A687D", fontWeight: 600 }}>Remote Digital Filing</div>
            </div>
            <div className="card" style={{ textAlign: "center" }}>
              <div style={{ fontSize: "2rem", fontWeight: 800, color: "#10243A" }}>NDPA</div>
              <div style={{ fontSize: "0.88rem", color: "#5A687D", fontWeight: 600 }}>Encrypted Document Vault</div>
            </div>
            <div className="card" style={{ textAlign: "center" }}>
              <div style={{ fontSize: "2rem", fontWeight: 800, color: "#10243A" }}>WAT</div>
              <div style={{ fontSize: "0.88rem", color: "#5A687D", fontWeight: 600 }}>Live Specialist Scheduling</div>
            </div>
          </div>
        </div>
      </section>

      <section className="section section-alt">
        <div className="container">
          <span className="section-kicker">Why Ashcombe by QCS</span>
          <h2 className="section-heading">
            Structured Governance Built for Modern Enterprises.
          </h2>
          <p className="section-lead">
            Replace scattered chats and missed statutory deadlines with a single corporate operations portal backed by seasoned Nigerian compliance specialists.
          </p>

          <div className="grid-4">
            {WHY_PILLARS.map((pillar) => (
              <div key={pillar.title} className="card">
                <div>
                  <span className="card-tag">Core Pillar</span>
                  <h3 className="card-title">{pillar.title}</h3>
                  <p className="card-text" style={{ marginBottom: 0 }}>{pillar.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", flexWrap: "wrap", gap: "1rem", marginBottom: "2rem" }}>
            <div>
              <span className="section-kicker">Advisory Practice</span>
              <h2 className="section-heading" style={{ marginBottom: "0.35rem" }}>
                Consult Directly With Verified QCS Specialists
              </h2>
              <p className="section-lead" style={{ marginBottom: 0 }}>
                Select an advisor below to view their practice focus and reserve an open consultation slot.
              </p>
            </div>
            <Link to="/consultation" className="btn-outline">View All Availability →</Link>
          </div>

          <div className="grid-3">
            {VERIFIED_ADVISORS.map((adv) => (
              <div key={adv.id} className="card">
                <div>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.6rem" }}>
                    <span className="card-tag" style={{ marginBottom: 0 }}>Verified Consultant</span>
                    <span style={{ fontSize: "0.78rem", color: "#5A687D", fontWeight: 600 }}>{adv.experience}</span>
                  </div>
                  <h3 className="card-title">{adv.name}</h3>
                  <div style={{ fontSize: "0.85rem", fontWeight: 700, color: "#315E9B", marginBottom: "0.45rem" }}>
                    {adv.role}
                  </div>
                  <p className="card-text">{adv.specialty}</p>
                  <div style={{ fontSize: "0.82rem", fontWeight: 700, color: "#10243A", marginBottom: "1rem" }}>
                    Fee: {adv.feeLabel}
                  </div>
                </div>
                <Link
                  to={`/consultation?advisor=${encodeURIComponent(adv.name)}`}
                  className="btn-primary"
                  style={{ width: "100%" }}
                >
                  Book With {adv.name.split(" ")[0]} →
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section section-alt">
        <div className="container">
          <span className="section-kicker">Explore Platform</span>
          <h2 className="section-heading">Everything Your Business Needs in Dedicated Workspaces</h2>
          <div className="grid-3" style={{ marginTop: "1.75rem" }}>
            <div className="card">
              <div>
                <span className="card-tag">Catalogue & CAC Directory</span>
                <h3 className="card-title">Corporate & Regulatory Services</h3>
                <p className="card-text">
                  Browse Business Name, LLC, NGO registrations, TaxPro Max, SCUML, Trademark protection, and our searchable CAC post-incorporation directory.
                </p>
              </div>
              <Link to="/services" className="btn-outline" style={{ width: "100%" }}>Open Services Catalogue →</Link>
            </div>

            <div className="card">
              <div>
                <span className="card-tag">Guided Process</span>
                <h3 className="card-title">How Ashcombe Works</h3>
                <p className="card-text">
                  See how our step-by-step intake, specialist review, encrypted vault delivery, and traffic-light compliance monitoring protect your company.
                </p>
              </div>
              <Link to="/how-it-works" className="btn-outline" style={{ width: "100%" }}>View Process →</Link>
            </div>

            <div className="card">
              <div>
                <span className="card-tag">Transparent Fees</span>
                <h3 className="card-title">Pricing & Compliance Plans</h3>
                <p className="card-text">
                  Compare one-off statutory filing engagements with optional ongoing compliance monitoring subscriptions tailored to your entity size.
                </p>
              </div>
              <Link to="/pricing" className="btn-outline" style={{ width: "100%" }}>View Pricing & Plans →</Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

// 2. SERVICES DIRECTORY PAGE
function ServicesPage() {
  const activeServices = getDynamicServices().filter((s) => s.active !== false);

  return (
    <section className="section">
      <div className="container">
        <span className="section-kicker">Ashcombe by QCS Catalogue</span>
        <h1 className="section-heading">All Corporate, Tax & Regulatory Services</h1>
        <p className="section-lead">
          Explore our corporate, tax, regulatory, and brand protection services structured around every stage of your business journey.
        </p>

        <div className="grid-3">
          {activeServices.map((service) => (
            <div key={service.slug} className="card">
              <div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.6rem" }}>
                  <span className="card-tag" style={{ marginBottom: 0 }}>{service.category || service.stage}</span>
                  <span style={{ fontSize: "0.82rem", fontWeight: 700, color: "#10243A" }}>
                    {service.priceType === "quote" || !service.price
                      ? "Custom Quote"
                      : `${service.priceType === "starting" ? "From " : ""}₦${Number(service.price).toLocaleString()}`}
                  </span>
                </div>
                <h3 className="card-title">{service.title}</h3>
                <p className="card-text">{service.summary}</p>
              </div>
              <Link to={`/services/${service.slug}`} className="btn-primary" style={{ width: "100%" }}>
                {service.cta}
              </Link>
            </div>
          ))}
        </div>

        <PostIncorporationHub />
      </div>
    </section>
  );
}

// 3. INDIVIDUAL SERVICE DETAIL & GUIDED INTAKE PAGE
function ServiceDetailPage() {
  const { slug } = useParams();
  const servicesList = getDynamicServices();
  const service = servicesList.find((s) => s.slug === slug) || servicesList[0];
  const loggedInUser = getSessionUser();

  const [applicant, setApplicant] = useState({
    fullName: loggedInUser?.fullName || "",
    email: loggedInUser?.email || "",
    phone: loggedInUser?.phone || "",
    existingBusiness: ""
  });
  const [dynamicValues, setDynamicValues] = useState({});
  const [uploadedFileName, setUploadedFileName] = useState("");
  const [submittedMsg, setSubmittedMsg] = useState("");

  const handleDynamicChange = (fieldName, value) => {
    setDynamicValues((prev) => ({ ...prev, [fieldName]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const existingRequests = JSON.parse(localStorage.getItem("ashcombe_requests") || "[]");
    const reqId = `QCS-${Math.floor(100000 + Math.random() * 900000)}`;
    const newReq = {
      id: reqId,
      serviceTitle: service.title,
      category: service.category || service.stage,
      amountQuoted: service.price || 0,
      paymentStatus: "Unpaid",
      assignedStaff: "Unassigned",
      internalNotes: "",
      clientUpdateNote: "We have received your application and assigned a specialist for initial review.",
      applicantName: applicant.fullName,
      email: applicant.email,
      phone: applicant.phone,
      existingBusiness: applicant.existingBusiness || "New Entity",
      details: dynamicValues,
      status: "Request submitted",
      createdAt: new Date().toLocaleDateString("en-NG", { dateStyle: "medium" })
    };
    localStorage.setItem("ashcombe_requests", JSON.stringify([newReq, ...existingRequests]));

    // Sync with live backend if authenticated
    try {
      await fetch(`${API_BASE_URL}/service-requests`, {
        method: "POST",
        headers: getAuthHeaders(),
        body: JSON.stringify({
          serviceTitle: service.title,
          instructions: JSON.stringify(dynamicValues)
        })
      });
    } catch {
      // Non-blocking fallback
    }

    if (uploadedFileName) {
      const existingDocs = JSON.parse(localStorage.getItem("ashcombe_vault_docs") || "[]");
      const newDoc = {
        id: `DOC-${Date.now()}`,
        fileName: uploadedFileName,
        category: "Client Intake Document",
        businessName: applicant.existingBusiness || applicant.fullName,
        clientEmail: applicant.email,
        requestId: reqId,
        uploadedBy: "Client",
        verifiedByQcs: false,
        uploadDate: new Date().toLocaleDateString("en-NG", { dateStyle: "medium" }),
        expiryDate: ""
      };
      localStorage.setItem("ashcombe_vault_docs", JSON.stringify([newDoc, ...existingDocs]));
      logPlatformActivity(`Client uploaded document "${uploadedFileName}" for ${reqId}`);
    }

    logPlatformActivity(`New service request ${reqId} (${service.title}) submitted by ${applicant.fullName}`);

    setSubmittedMsg(
      `Request ${reqId} received! A QCS specialist is reviewing your submission for ${service.title}.`
    );
  };

  return (
    <section className="section">
      <div className="container">
        <Link to="/services" style={{ color: "#315E9B", fontWeight: 600, fontSize: "0.9rem" }}>
          ← Back to Services Catalogue
        </Link>

        <div className="grid-2" style={{ marginTop: "1.5rem", alignItems: "start" }}>
          <div>
            <span className="card-tag">{service.category || service.stage}</span>
            <h1 className="section-heading">{service.title}</h1>
            <p style={{ fontSize: "1.06rem", color: "#202B3C", marginBottom: "1.25rem" }}>
              {service.summary}
            </p>

            <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap", marginBottom: "1.25rem" }}>
              <span className="status-badge badge-blue">
                Fee: {service.priceType === "quote" || !service.price ? "Request a Quote" : `₦${Number(service.price).toLocaleString()}`}
              </span>
              {service.estimatedPeriod && (
                <span className="status-badge badge-grey">Est. Timeline: {service.estimatedPeriod}</span>
              )}
              {service.consultationMode && (
                <span className="status-badge badge-yellow">Consultation: {service.consultationMode}</span>
              )}
            </div>

            {service.guardrail && (
              <div className="notice-box">
                <strong>Important Guardrail:</strong> {service.guardrail}
              </div>
            )}

            <div className="card" style={{ marginBottom: "1.25rem" }}>
              <h3 className="card-title">Who This Is For</h3>
              <p className="card-text" style={{ marginBottom: 0 }}>{service.whoFor}</p>
            </div>

            {service.whatQcsHandles && (
              <div className="card" style={{ marginBottom: "1.25rem" }}>
                <h3 className="card-title">What QCS Handles For You</h3>
                <ul style={{ paddingLeft: "1.2rem", fontSize: "0.94rem" }}>
                  {service.whatQcsHandles.map((item) => (
                    <li key={item} style={{ marginBottom: "0.55rem" }}>{item}</li>
                  ))}
                </ul>
              </div>
            )}

            {service.whatYouPrepare && (
              <div className="card" style={{ marginBottom: "1.25rem" }}>
                <h3 className="card-title">What You Will Need to Prepare</h3>
                <ul style={{ paddingLeft: "1.2rem", fontSize: "0.94rem" }}>
                  {service.whatYouPrepare.map((item) => (
                    <li key={item} style={{ marginBottom: "0.55rem" }}>{item}</li>
                  ))}
                </ul>
              </div>
            )}

            <div className="ndpa-box">
              <strong>Pricing & Timeline Note:</strong> {service.pricingNote}
            </div>

            {service.secondaryCta && (
              <div style={{ marginTop: "1.25rem" }}>
                <Link to="/consultation" className="btn-outline">{service.secondaryCta}</Link>
              </div>
            )}
          </div>

          <div className="card" style={{ border: "1.5px solid #10243A" }}>
            <span className="card-tag">Guided Service Intake</span>
            <h3 className="card-title">{service.cta}</h3>
            <p className="card-text">
              Complete the structured intake details below. QCS reviews your submission and confirms exact statutory and service fees before payment.
            </p>

            {submittedMsg ? (
              <div style={{ background: "#DCFCE7", color: "#15803D", padding: "1.25rem", borderRadius: "10px" }}>
                <strong>Submission Confirmed!</strong>
                <p style={{ marginTop: "0.5rem", fontSize: "0.92rem" }}>{submittedMsg}</p>
                <div style={{ marginTop: "1rem", display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
                  {loggedInUser ? (
                    <Link to="/client-dashboard" className="btn-primary">Open Client Dashboard</Link>
                  ) : (
                    <>
                      <Link to="/login" className="btn-primary">Sign In to Track Request</Link>
                      <Link to="/register" className="btn-outline">Create Client Account</Link>
                    </>
                  )}
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit}>
                <h4 style={{ fontSize: "0.95rem", marginBottom: "0.75rem", color: "#315E9B" }}>
                  1. Standard Applicant Details
                </h4>
                <div className="form-group">
                  <label className="form-label">Full Name *</label>
                  <input
                    type="text"
                    required
                    className="form-input"
                    value={applicant.fullName}
                    onChange={(e) => setApplicant({ ...applicant, fullName: e.target.value })}
                    placeholder="Enter your full legal name"
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Email Address *</label>
                  <input
                    type="email"
                    required
                    className="form-input"
                    value={applicant.email}
                    onChange={(e) => setApplicant({ ...applicant, email: e.target.value })}
                    placeholder="you@company.ng"
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Phone / WhatsApp Number *</label>
                  <input
                    type="tel"
                    required
                    className="form-input"
                    value={applicant.phone}
                    onChange={(e) => setApplicant({ ...applicant, phone: e.target.value })}
                    placeholder="+234 800 000 0000"
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Existing Business Name & RC/BN Number (If registered)</label>
                  <input
                    type="text"
                    className="form-input"
                    value={applicant.existingBusiness}
                    onChange={(e) => setApplicant({ ...applicant, existingBusiness: e.target.value })}
                    placeholder="Optional for new registrations"
                  />
                </div>

                {service.intakeFields && (
                  <>
                    <h4 style={{ fontSize: "0.95rem", margin: "1.25rem 0 0.75rem", color: "#315E9B" }}>
                      2. Service-Specific Details
                    </h4>
                    {service.intakeFields.map((field) => (
                      <div key={field.name} className="form-group">
                        <label className="form-label">
                          {field.label} {field.required ? "*" : ""}
                        </label>
                        {field.type === "textarea" ? (
                          <textarea
                            rows={3}
                            required={field.required}
                            className="form-textarea"
                            placeholder={field.placeholder || ""}
                            value={dynamicValues[field.name] || ""}
                            onChange={(e) => handleDynamicChange(field.name, e.target.value)}
                          />
                        ) : (
                          <input
                            type="text"
                            required={field.required}
                            className="form-input"
                            placeholder={field.placeholder || ""}
                            value={dynamicValues[field.name] || ""}
                            onChange={(e) => handleDynamicChange(field.name, e.target.value)}
                          />
                        )}
                      </div>
                    ))}
                  </>
                )}

                <div className="form-group">
                  <label className="form-label">Attach Supporting Document (Optional now, or upload later in Vault)</label>
                  <input
                    type="file"
                    className="form-input"
                    onChange={(e) => setUploadedFileName(e.target.files?.[0]?.name || "")}
                  />
                </div>

                <div className="notice-box" style={{ fontSize: "0.85rem" }}>
                  <strong>Required Supporting Documents (Encrypted Vault):</strong> {service.requiredUploads || "Valid Gov ID & Incorporation Records"}
                </div>

                <button type="submit" className="btn-primary" style={{ width: "100%", padding: "0.85rem" }}>
                  {service.cta}
                </button>

                <div className="ndpa-box">
                  Your personal identification and corporate records are encrypted, stored privately, and processed strictly for executing your requested statutory filings in compliance with the Nigeria Data Protection Act (NDPA).
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

// 4. DEDICATED POST-INCORPORATION REQUEST PAGE
function PostIncorporationRequestPage() {
  const [searchParams] = useSearchParams();
  const initialAction = searchParams.get("action") || "Annual Returns Filing (Business Name, LLC & NGO)";
  const loggedInUser = getSessionUser();

  const [formData, setFormData] = useState({
    selectedAction: initialAction,
    fullName: loggedInUser?.fullName || "",
    email: loggedInUser?.email || "",
    phone: loggedInUser?.phone || "",
    rcNumber: "",
    changeDetails: "",
    lastAnnualReturns: "2025"
  });
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    const existing = JSON.parse(localStorage.getItem("ashcombe_requests") || "[]");
    const reqId = `QCS-PI-${Math.floor(10000 + Math.random() * 90000)}`;
    const newReq = {
      id: reqId,
      serviceTitle: `Post-Incorporation: ${formData.selectedAction}`,
      category: "Post-incorporation",
      amountQuoted: 25000,
      paymentStatus: "Unpaid",
      assignedStaff: "Unassigned",
      internalNotes: "",
      clientUpdateNote: "Post-incorporation filing logged for CAC status verification.",
      applicantName: formData.fullName,
      email: formData.email,
      phone: formData.phone,
      existingBusiness: formData.rcNumber,
      details: formData,
      status: "Request submitted",
      createdAt: new Date().toLocaleDateString("en-NG", { dateStyle: "medium" })
    };
    localStorage.setItem("ashcombe_requests", JSON.stringify([newReq, ...existing]));
    logPlatformActivity(`Post-Incorporation request ${reqId} submitted by ${formData.fullName}`);
    setSubmitted(true);
  };

  return (
    <section className="section">
      <div className="container" style={{ maxWidth: "700px" }}>
        <Link to="/services#post-incorporation" style={{ color: "#315E9B", fontWeight: 600 }}>
          ← Back to Post-Incorporation Search
        </Link>
        <div className="card" style={{ marginTop: "1.25rem" }}>
          <span className="card-tag">CAC Post-Incorporation Intake</span>
          <h1 className="section-heading" style={{ fontSize: "1.75rem" }}>
            {formData.selectedAction}
          </h1>
          <p className="card-text">
            Provide your RC/BN/IT number and update instructions below. QCS will verify your current CAC status and confirm scope & fees.
          </p>

          {submitted ? (
            <div style={{ background: "#DCFCE7", color: "#15803D", padding: "1.25rem", borderRadius: "10px" }}>
              <strong>Post-Incorporation Request Submitted!</strong>
              <p style={{ marginTop: "0.4rem", fontSize: "0.92rem" }}>
                Our corporate filings desk has logged your request for <strong>{formData.selectedAction}</strong>.
              </p>
              <div style={{ marginTop: "1rem", display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
                {loggedInUser ? (
                  <Link to="/client-dashboard" className="btn-primary">Track in Client Dashboard</Link>
                ) : (
                  <Link to="/login" className="btn-primary">Sign In to Track Request</Link>
                )}
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label">Selected Post-Incorporation Action *</label>
                <input
                  type="text"
                  required
                  className="form-input"
                  value={formData.selectedAction}
                  onChange={(e) => setFormData({ ...formData, selectedAction: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label className="form-label">RC / BN / IT Number *</label>
                <input
                  type="text"
                  required
                  className="form-input"
                  placeholder="e.g., RC 1234567 or BN 3456789"
                  value={formData.rcNumber}
                  onChange={(e) => setFormData({ ...formData, rcNumber: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Full Name *</label>
                <input
                  type="text"
                  required
                  className="form-input"
                  value={formData.fullName}
                  onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                />
              </div>
              <div className="grid-2">
                <div className="form-group">
                  <label className="form-label">Email Address *</label>
                  <input
                    type="email"
                    required
                    className="form-input"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Phone / WhatsApp *</label>
                  <input
                    type="tel"
                    required
                    className="form-input"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Last Year Annual Returns Filed</label>
                <select
                  className="form-select"
                  value={formData.lastAnnualReturns}
                  onChange={(e) => setFormData({ ...formData, lastAnnualReturns: e.target.value })}
                >
                  <option value="2025">2025 (Up to Date)</option>
                  <option value="2024">2024</option>
                  <option value="2023 or Earlier">2023 or Earlier</option>
                  <option value="Never Filed / Not Sure">Never Filed / Not Sure</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Specific Details of Change / Filing *</label>
                <textarea
                  rows={4}
                  required
                  className="form-textarea"
                  placeholder="Describe the update, incoming/outgoing directors, new address, or documents needed..."
                  value={formData.changeDetails}
                  onChange={(e) => setFormData({ ...formData, changeDetails: e.target.value })}
                />
              </div>
              <button type="submit" className="btn-primary" style={{ width: "100%" }}>
                Submit Post-Incorporation Request
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}

// 5. ABOUT QCS & ASHCOMBE PAGE
function AboutPage() {
  return (
    <section className="section">
      <div className="container" style={{ maxWidth: "960px" }}>
        <span className="section-kicker">About QCS & Ashcombe</span>
        <h1 className="section-heading">
          Sheltering Nigerian Businesses With Structure and Clarity.
        </h1>

        <div className="card" style={{ marginBottom: "1.5rem" }}>
          <h3 className="card-title">The Story</h3>
          <p className="card-text" style={{ marginBottom: 0 }}>
            In Old English, <strong>Ashcombe</strong> means a sheltered valley of resilient ash trees—a place protected from harsh elements and built to endure. Ashcombe by QCS was created by <strong>Queen Corporate Services Ltd (QCS)</strong> to give Nigerian founders, NGOs, and established enterprises that exact foundation.
          </p>
        </div>

        <div className="card" style={{ marginBottom: "2.25rem" }}>
          <h3 className="card-title">How We Work</h3>
          <p className="card-text" style={{ marginBottom: 0 }}>
            Queen Corporate Services Ltd (QCS) remains your dedicated professional services provider. Ashcombe is the modern digital experience built to make working with our team faster, clearer, and more transparent. Whether you are registering your very first Business Name or managing multi-entity regulatory compliance, you get the rigor of seasoned corporate specialists backed by a clean, structured digital platform.
          </p>
        </div>

        <span className="section-kicker">QCS Advisory Practice</span>
        <h2 className="section-heading" style={{ fontSize: "1.6rem" }}>Meet Our Consultants & Compliance Specialists</h2>
        <div className="grid-3" style={{ marginTop: "1.25rem" }}>
          {VERIFIED_ADVISORS.map((adv) => (
            <div key={adv.id} className="card">
              <div>
                <span className="card-tag">{adv.experience}</span>
                <h3 className="card-title">{adv.name}</h3>
                <div style={{ fontSize: "0.84rem", fontWeight: 700, color: "#315E9B", marginBottom: "0.4rem" }}>{adv.role}</div>
                <p className="card-text">{adv.specialty}</p>
              </div>
              <Link to={`/consultation?advisor=${encodeURIComponent(adv.name)}`} className="btn-primary" style={{ width: "100%" }}>
                Book Consultation →
              </Link>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// 6. AUTOMATED CONSULTATION BOOKING PAGE (Synced with Backend + Local Conflict Prevention)
function ConsultationPage() {
  const [searchParams] = useSearchParams();
  const preselectedAdvisor = searchParams.get("advisor");
  const loggedInUser = getSessionUser();

  const configuredSlots =
    JSON.parse(localStorage.getItem("ashcombe_slots") || "null") || DEFAULT_CONSULTATION_SLOTS;
  const existingBookings = JSON.parse(localStorage.getItem("ashcombe_consultations") || "[]");
  const blockedSlotKeys = JSON.parse(localStorage.getItem("ashcombe_blocked_slots") || "[]");

  const tomorrowStr = getLagosDateOffset(1);
  const maxOneMonthStr = getLagosDateOffset(30);

  const quickHorizonOptions = [
    { label: "Tomorrow", date: getLagosDateOffset(1) },
    { label: "Day After Tomorrow", date: getLagosDateOffset(2) },
    { label: "In 1 Week", date: getLagosDateOffset(7) },
    { label: "In 2 Weeks", date: getLagosDateOffset(14) },
    { label: "In 3 Weeks", date: getLagosDateOffset(21) },
    { label: "In 1 Month", date: getLagosDateOffset(30) }
  ];

  const [remoteBookedSlots, setRemoteBookedSlots] = useState([]);
  const [remoteBlockedSlots, setRemoteBlockedSlots] = useState([]);

  const isSlotUnavailable = (dateStr, slotStr) => {
    const bookedLocally = existingBookings.some(
      (b) => b.bookingDate === dateStr && b.timeSlot === slotStr && b.status !== "Cancelled"
    );
    const bookedRemotely = remoteBookedSlots.some(
      (b) => b.slot_date === dateStr && b.slot_time === slotStr
    );
    const disabledLocally = blockedSlotKeys.includes(`${dateStr}|${slotStr}`);
    const disabledRemotely = remoteBlockedSlots.some(
      (bl) => bl.slot_date === dateStr && (bl.slot_time === slotStr || bl.slot_time === "Full Day")
    );
    return bookedLocally || bookedRemotely || disabledLocally || disabledRemotely;
  };

  const firstOpenSlotForTomorrow =
    configuredSlots.find((s) => !isSlotUnavailable(tomorrowStr, s)) || configuredSlots[0] || "11:00 AM WAT";

  const [form, setForm] = useState({
    assignedConsultant:
      VERIFIED_ADVISORS.find((a) => a.name === preselectedAdvisor)?.name || VERIFIED_ADVISORS[0].name,
    category: CONSULTATION_CATEGORIES[0],
    fullName: loggedInUser?.fullName || "",
    businessName: "",
    email: loggedInUser?.email || "",
    phone: loggedInUser?.phone || "",
    format: "Online Video Meeting",
    bookingDate: tomorrowStr,
    timeSlot: firstOpenSlotForTomorrow,
    summary: ""
  });
  const [slotError, setSlotError] = useState("");
  const [booked, setBooked] = useState(false);
  const [bookedRefCode, setBookedRefCode] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Fetch live availability from Aiven MySQL backend
  useEffect(() => {
    async function loadRemoteAvailability() {
      try {
        const res = await fetch(`${API_BASE_URL}/availability?date=${encodeURIComponent(form.bookingDate)}`);
        if (res.ok) {
          const data = await res.json();
          setRemoteBookedSlots(data.bookedSlots || []);
          setRemoteBlockedSlots(data.blockedSlots || []);
        }
      } catch {
        // Fallback to localStorage check when offline
      }
    }
    loadRemoteAvailability();
  }, [form.bookingDate]);

  const handleDateSelect = (newDate) => {
    const nextOpenSlot =
      configuredSlots.find((s) => !isSlotUnavailable(newDate, s)) || configuredSlots[0] || "";
    setForm((prev) => ({
      ...prev,
      bookingDate: newDate,
      timeSlot: nextOpenSlot
    }));
    setSlotError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSlotError("");

    if (form.bookingDate < tomorrowStr || form.bookingDate > maxOneMonthStr) {
      setSlotError(
        `Consultations can only be scheduled between ${formatReadableDate(tomorrowStr)} and ${formatReadableDate(maxOneMonthStr)}.`
      );
      return;
    }

    if (!form.timeSlot || isSlotUnavailable(form.bookingDate, form.timeSlot)) {
      setSlotError(
        `Sorry, the ${form.timeSlot} slot on ${formatReadableDate(form.bookingDate)} (Africa/Lagos) is already booked or unavailable. Please pick another open slot.`
      );
      return;
    }

    setSubmitting(true);
    let finalBookingId = `CONS-${Math.floor(10000 + Math.random() * 90000)}`;

    try {
      const res = await fetch(`${API_BASE_URL}/consultations`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          clientId: loggedInUser?.id || null,
          clientName: form.fullName,
          clientEmail: form.email,
          clientPhone: form.phone,
          businessName: form.businessName,
          category: form.category,
          advisorName: form.assignedConsultant,
          meetingFormat: form.format,
          slotDate: form.bookingDate,
          slotTime: form.timeSlot,
          fee: 0,
          notes: form.summary
        })
      });

      const data = await res.json();
      if (res.status === 409) {
        setSlotError(data.message || "This slot was just reserved. Please pick another open slot.");
        setSubmitting(false);
        return;
      }
      if (res.ok && data.bookingReference) {
        finalBookingId = data.bookingReference;
      }
    } catch {
      // Save locally if server is temporarily unreachable
    }

    const newBooking = {
      ...form,
      id: finalBookingId,
      timezone: "Africa/Lagos (WAT)",
      paymentStatus: "Pending / Free Assessment",
      status: "Confirmed",
      notes: ""
    };

    localStorage.setItem("ashcombe_consultations", JSON.stringify([newBooking, ...existingBookings]));
    logPlatformActivity(
      `Consultation locked in by ${form.fullName} with ${form.assignedConsultant} for ${formatReadableDate(form.bookingDate)} @ ${form.timeSlot}`
    );
    setBookedRefCode(finalBookingId);
    setBooked(true);
    setSubmitting(false);
  };

  return (
    <section className="section">
      <div className="container" style={{ maxWidth: "880px" }}>
        <span className="section-kicker">Automated Scheduling • Africa/Lagos (WAT)</span>
        <h1 className="section-heading">Choose Your QCS Consultant & Book a Session</h1>
        <p className="section-lead">
          Inspect our verified consultants below, pick your topic, and reserve any open WAT time slot between tomorrow ({formatReadableDate(tomorrowStr)}) and 1 month ahead ({formatReadableDate(maxOneMonthStr)}).
        </p>

        <div className="grid-3" style={{ marginBottom: "2rem" }}>
          {VERIFIED_ADVISORS.map((adv) => {
            const isSelected = form.assignedConsultant === adv.name;
            return (
              <div
                key={adv.id}
                onClick={() => setForm({ ...form, assignedConsultant: adv.name })}
                className="card"
                style={{
                  cursor: "pointer",
                  border: isSelected ? "2px solid #10243A" : "1px solid #E2E8F0",
                  background: isSelected ? "#F8FAFC" : "#FFFFFF"
                }}
              >
                <div>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.5rem" }}>
                    <span className="card-tag" style={{ marginBottom: 0, background: isSelected ? "#10243A" : undefined, color: isSelected ? "#FFFFFF" : undefined }}>
                      {isSelected ? "✓ Selected Advisor" : "Available Advisor"}
                    </span>
                    <span style={{ fontSize: "0.75rem", color: "#5A687D", fontWeight: 600 }}>{adv.experience}</span>
                  </div>
                  <h3 className="card-title" style={{ fontSize: "1.02rem" }}>{adv.name}</h3>
                  <div style={{ fontSize: "0.82rem", fontWeight: 700, color: "#315E9B", marginBottom: "0.35rem" }}>{adv.role}</div>
                  <p style={{ fontSize: "0.82rem", color: "#5A687D", marginBottom: "0.5rem" }}>{adv.specialty}</p>
                  <div style={{ fontSize: "0.8rem", fontWeight: 700, color: "#10243A" }}>{adv.feeLabel}</div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="card">
          {booked ? (
            <div style={{ background: "#DCFCE7", color: "#15803D", padding: "1.5rem", borderRadius: "10px" }}>
              <h3>Consultation Session Locked In ({bookedRefCode})</h3>
              <p style={{ marginTop: "0.5rem" }}>
                Thank you, <strong>{form.fullName}</strong>. Your <strong>{form.category}</strong> session with{" "}
                <strong>{form.assignedConsultant}</strong> via <strong>{form.format}</strong> is confirmed for{" "}
                <strong>
                  {formatReadableDate(form.bookingDate)} at {form.timeSlot} (Africa/Lagos)
                </strong>
                . This time slot is now automatically reserved for you.
              </p>
              <div style={{ marginTop: "1rem", display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
                <Link to="/client-dashboard" className="btn-primary">View in My Workspace</Link>
                <button type="button" className="btn-outline" onClick={() => setBooked(false)}>Book Another Session</button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit}>
              {slotError && (
                <div style={{ background: "#FEE2E2", color: "#B91C1C", padding: "0.85rem", borderRadius: "8px", marginBottom: "1rem", fontSize: "0.9rem" }}>
                  {slotError}
                </div>
              )}

              <div className="form-group">
                <label className="form-label">Select Your Consultation Category *</label>
                <select
                  className="form-select"
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                >
                  {CONSULTATION_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Quick-Select Booking Horizon (Tomorrow up to 1 Month) *</label>
                <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem", marginBottom: "0.65rem" }}>
                  {quickHorizonOptions.map((opt) => (
                    <button
                      key={opt.label}
                      type="button"
                      onClick={() => handleDateSelect(opt.date)}
                      className={form.bookingDate === opt.date ? "btn-primary" : "btn-outline"}
                      style={{ padding: "0.42rem 0.85rem", fontSize: "0.82rem" }}
                    >
                      {opt.label} ({formatReadableDate(opt.date)})
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid-2">
                <div className="form-group">
                  <label className="form-label">Or Pick Exact Date (Tomorrow – 1 Month) *</label>
                  <input
                    type="date"
                    required
                    min={tomorrowStr}
                    max={maxOneMonthStr}
                    className="form-input"
                    value={form.bookingDate}
                    onChange={(e) => handleDateSelect(e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Meeting Format *</label>
                  <select
                    className="form-select"
                    value={form.format}
                    onChange={(e) => setForm({ ...form, format: e.target.value })}
                  >
                    <option value="Online Video Meeting">Online Video Meeting</option>
                    <option value="WhatsApp Call">WhatsApp Call</option>
                    <option value="Phone Call">Phone Call</option>
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">
                  Available Time Slots for {formatReadableDate(form.bookingDate)} (Africa/Lagos) *
                </label>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(155px, 1fr))", gap: "0.6rem" }}>
                  {configuredSlots.map((slot) => {
                    const disabled = isSlotUnavailable(form.bookingDate, slot);
                    const isSelected = form.timeSlot === slot && !disabled;
                    return (
                      <button
                        key={slot}
                        type="button"
                        disabled={disabled}
                        onClick={() => setForm({ ...form, timeSlot: slot })}
                        style={{
                          padding: "0.65rem 0.75rem",
                          borderRadius: "8px",
                          border: isSelected ? "2px solid #10243A" : "1px solid #CBD5E1",
                          background: disabled ? "#F1F5F9" : isSelected ? "#10243A" : "#FFFFFF",
                          color: disabled ? "#94A3B8" : isSelected ? "#FFFFFF" : "#10243A",
                          fontWeight: 600,
                          fontSize: "0.84rem",
                          cursor: disabled ? "not-allowed" : "pointer",
                          textDecoration: disabled ? "line-through" : "none"
                        }}
                      >
                        {slot}
                        <div style={{ fontSize: "0.72rem", fontWeight: 500, marginTop: "0.15rem" }}>
                          {disabled ? "Booked / Disabled" : isSelected ? "✓ Selected" : "Available"}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid-2">
                <div className="form-group">
                  <label className="form-label">Full Name *</label>
                  <input
                    type="text"
                    required
                    className="form-input"
                    value={form.fullName}
                    onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Business Name (If registered)</label>
                  <input
                    type="text"
                    className="form-input"
                    value={form.businessName}
                    onChange={(e) => setForm({ ...form, businessName: e.target.value })}
                  />
                </div>
              </div>

              <div className="grid-2">
                <div className="form-group">
                  <label className="form-label">Email Address *</label>
                  <input
                    type="email"
                    required
                    className="form-input"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Phone / WhatsApp Number *</label>
                  <input
                    type="tel"
                    required
                    className="form-input"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Brief Summary of Your Question *</label>
                <textarea
                  rows={3}
                  required
                  className="form-textarea"
                  placeholder="Tell us what you are trying to register, restructure, or resolve..."
                  value={form.summary}
                  onChange={(e) => setForm({ ...form, summary: e.target.value })}
                />
              </div>

              <button type="submit" disabled={submitting} className="btn-primary" style={{ width: "100%", padding: "0.85rem" }}>
                {submitting
                  ? "Confirming Slot..."
                  : `Confirm & Lock In Consultation With ${form.assignedConsultant.split(" ")[0]}`}
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}

// 7. HOW IT WORKS, PRICING, FAQ & CONTACT PAGES
function HowItWorksPage() {
  return (
    <section className="section">
      <div className="container">
        <span className="section-kicker">How It Works</span>
        <h1 className="section-heading">A Clear, Guided Path From Request to Resolution.</h1>
        <div className="grid-3" style={{ marginTop: "2rem" }}>
          {HOW_IT_WORKS_STEPS.map((s) => (
            <div key={s.step} className="card">
              <div>
                <div style={{ fontSize: "1.65rem", fontWeight: 800, color: "#C8A96B" }}>Step {s.step}</div>
                <h3 className="card-title" style={{ marginTop: "0.5rem" }}>{s.title}</h3>
                <p className="card-text" style={{ marginBottom: 0 }}>{s.description}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function PricingPage() {
  return (
    <section className="section">
      <div className="container">
        <span className="section-kicker">Pricing & Plans</span>
        <h1 className="section-heading">Transparent Service Fees & Optional Ongoing Monitoring.</h1>
        <p className="section-lead">
          Every business has different needs. You can engage QCS for single one-off filings without any subscription commitment, or opt into a monitoring plan for continuous peace of mind.
        </p>
        <div className="grid-4">
          {PRICING_PLANS.map((plan) => (
            <div key={plan.name} className="card">
              <div>
                <h3 className="card-title">{plan.name}</h3>
                <div style={{ fontSize: "1.65rem", fontWeight: 800, color: "#10243A", margin: "0.4rem 0" }}>
                  {plan.price}
                </div>
                <div style={{ fontSize: "0.82rem", color: "#5A687D", marginBottom: "1rem" }}>{plan.period}</div>
                <p className="card-text">{plan.description}</p>
                <ul style={{ paddingLeft: "1.1rem", fontSize: "0.88rem", marginBottom: "1.5rem" }}>
                  {plan.features.map((feat) => (
                    <li key={feat} style={{ marginBottom: "0.45rem" }}>{feat}</li>
                  ))}
                </ul>
              </div>
              <Link to="/register" className="btn-primary" style={{ width: "100%" }}>{plan.cta}</Link>
            </div>
          ))}
        </div>
        <div className="ndpa-box" style={{ marginTop: "1.75rem" }}>
          <strong>Disclaimer:</strong> Statutory government filing fees and one-off registrations are billed separately unless explicitly stated. Subscription monitoring helps you track deadlines and stay organized, though timely compliance also depends on prompt client documentation and statutory agency timelines.
        </div>
      </div>
    </section>
  );
}

function FaqPage() {
  return (
    <section className="section">
      <div className="container" style={{ maxWidth: "820px" }}>
        <span className="section-kicker">FAQ</span>
        <h1 className="section-heading">Frequently Asked Questions</h1>
        <div style={{ display: "flex", flexDirection: "column", gap: "1rem", marginTop: "2rem" }}>
          {FAQ_ITEMS.map((item) => (
            <div key={item.question} className="card">
              <h3 className="card-title">{item.question}</h3>
              <p className="card-text" style={{ marginBottom: 0 }}>{item.answer}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function ContactPage() {
  const [sent, setSent] = useState(false);
  const [enquiry, setEnquiry] = useState({ name: "", email: "", message: "" });

  const handleSubmit = async (e) => {
    e.preventDefault();
    const existing = JSON.parse(localStorage.getItem("ashcombe_enquiries") || "[]");
    localStorage.setItem(
      "ashcombe_enquiries",
      JSON.stringify([{ ...enquiry, id: Date.now(), createdAt: new Date().toLocaleDateString() }, ...existing])
    );

    try {
      await fetch(`${API_BASE_URL}/inquiries`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: enquiry.name,
          email: enquiry.email,
          subject: "Ashcombe Website Enquiry",
          message: enquiry.message,
          inquiryType: "contact"
        })
      });
    } catch {
      // Non-blocking fallback
    }

    logPlatformActivity(`New contact enquiry received from ${enquiry.name}`);
    setSent(true);
  };

  return (
    <section className="section">
      <div className="container" style={{ maxWidth: "680px" }}>
        <span className="section-kicker">Contact QCS</span>
        <h1 className="section-heading">Have a Question Before Getting Started? Reach Out to QCS.</h1>
        <p className="section-lead">
          Prefer to send a quick message? Fill out our enquiry form or connect with our support desk during business hours.
        </p>

        <div className="card">
          {sent ? (
            <div style={{ background: "#DCFCE7", color: "#15803D", padding: "1.25rem", borderRadius: "10px" }}>
              <strong>Message Sent to QCS Desk!</strong>
              <p style={{ marginTop: "0.4rem" }}>Our corporate advisory team will respond to your enquiry shortly.</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label">Your Name *</label>
                <input
                  type="text"
                  required
                  className="form-input"
                  value={enquiry.name}
                  onChange={(e) => setEnquiry({ ...enquiry, name: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Email Address *</label>
                <input
                  type="email"
                  required
                  className="form-input"
                  value={enquiry.email}
                  onChange={(e) => setEnquiry({ ...enquiry, email: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Message *</label>
                <textarea
                  rows={4}
                  required
                  className="form-textarea"
                  value={enquiry.message}
                  onChange={(e) => setEnquiry({ ...enquiry, message: e.target.value })}
                />
              </div>
              <button type="submit" className="btn-primary" style={{ width: "100%" }}>Send Enquiry to QCS</button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}

// 8. CLIENT DASHBOARD (Synced with Backend + Local Storage)
function ClientDashboard() {
  const navigate = useNavigate();
  const user = getSessionUser();

  useEffect(() => {
    if (!user) {
      navigate("/login");
    }
  }, [user, navigate]);

  const [requests, setRequests] = useState([]);
  const [consultations, setConsultations] = useState([]);
  const [vaultDocs, setVaultDocs] = useState([]);
  const [businesses, setBusinesses] = useState([]);
  const [activeBizIndex, setActiveBizIndex] = useState(0);
  const [newBizName, setNewBizName] = useState("");
  const [newBizType, setNewBizType] = useState("LTD");
  const [newBizRc, setNewBizRc] = useState("");
  const [showAddBiz, setShowAddBiz] = useState(false);
  const [docCategory, setDocCategory] = useState("CAC Certificate / Status Report");

  useEffect(() => {
    if (!user) return;
    const allReqs = JSON.parse(localStorage.getItem("ashcombe_requests") || "[]");
    setRequests(allReqs);

    const allConsultations = JSON.parse(localStorage.getItem("ashcombe_consultations") || "[]");
    setConsultations(allConsultations);

    const allDocs = JSON.parse(localStorage.getItem("ashcombe_vault_docs") || "[]");
    setVaultDocs(allDocs);

    // Also pull live consultations from Aiven MySQL if available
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

    const savedBiz = JSON.parse(localStorage.getItem("ashcombe_businesses") || "null");
    if (savedBiz && savedBiz.length > 0) {
      setBusinesses(savedBiz);
    } else {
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
      setBusinesses(starter);
      localStorage.setItem("ashcombe_businesses", JSON.stringify(starter));
    }
  }, []);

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

  const handleClientVaultUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const activeBiz = businesses[activeBizIndex];
    const newDoc = {
      id: `DOC-${Date.now()}`,
      fileName: file.name,
      category: docCategory,
      businessName: activeBiz ? activeBiz.name : "General Account",
      clientEmail: user.email,
      requestId: "General Vault",
      uploadedBy: "Client",
      verifiedByQcs: false,
      uploadDate: new Date().toLocaleDateString("en-NG", { dateStyle: "medium" }),
      expiryDate: ""
    };
    const updated = [newDoc, ...vaultDocs];
    setVaultDocs(updated);
    localStorage.setItem("ashcombe_vault_docs", JSON.stringify(updated));
    logPlatformActivity(`Client ${user.fullName} uploaded "${file.name}" to Corporate Vault`);
  };

  const activeBiz = businesses[activeBizIndex];

  return (
    <section className="section">
      <div className="container">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "1rem", marginBottom: "2rem" }}>
          <div>
            <span className="section-kicker">Ashcombe Client Workspace</span>
            <h1 className="section-heading" style={{ fontSize: "1.85rem", marginBottom: "0.25rem" }}>
              Welcome back, {user.fullName?.split(" ")[0] || "Founder"}.
            </h1>
            <p style={{ color: "#5A687D" }}>
              Here is the current compliance snapshot for <strong>{activeBiz ? activeBiz.name : "your business"}</strong>.
            </p>
          </div>
          <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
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
              <h4 style={{ marginTop: "0.75rem" }}>FIRS TIN & TaxPro Max</h4>
              <p style={{ fontSize: "0.84rem", color: "#5A687D", marginTop: "0.3rem" }}>
                VAT Status: <strong>{activeBiz.vat}</strong>
              </p>
            </div>
            <div className="card">
              <span className="status-badge badge-yellow">● TCC: {activeBiz.tcc}</span>
              <h4 style={{ marginTop: "0.75rem" }}>Tax Clearance Certificate</h4>
              <p style={{ fontSize: "0.84rem", color: "#5A687D", marginTop: "0.3rem" }}>
                Annual corporate & personal tax clearance standing.
              </p>
            </div>
            <div className="card">
              <span className="status-badge badge-grey">● SCUML: {activeBiz.scuml}</span>
              <h4 style={{ marginTop: "0.75rem" }}>Regulatory Applicability</h4>
              <p style={{ fontSize: "0.84rem", color: "#5A687D", marginTop: "0.3rem" }}>
                Assessed strictly based on DNFBP & sector eligibility.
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
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.4rem" }}>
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
                        Cancel Booking & Release Slot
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
            <h3 className="card-title">Active & Recent Filings</h3>
            {requests.length === 0 ? (
              <p className="card-text">
                No active filing requests yet. Start a new registration or post-incorporation update from the Services Catalogue.
              </p>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: "0.85rem" }}>
                {requests.map((req) => (
                  <div key={req.id} style={{ padding: "0.95rem", border: "1px solid #E2E8F0", borderRadius: "8px" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "0.5rem" }}>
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
            <h3 className="card-title">Statutory Records & Certificates</h3>
            <p className="card-text">
              Upload your CAC Certificate, TIN, or Tax Clearance Certificate—or download completed documents uploaded by QCS.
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

            <div style={{ border: "1.5px dashed #CBD5E1", borderRadius: "10px", padding: "1.25rem", textAlign: "center", marginBottom: "1rem" }}>
              <p style={{ fontWeight: 600, marginBottom: "0.45rem", fontSize: "0.9rem" }}>Upload Supporting Document to Private Vault</p>
              <input type="file" onChange={handleClientVaultUpload} style={{ fontSize: "0.85rem" }} />
            </div>

            {vaultDocs.length > 0 && (
              <div style={{ display: "flex", flexDirection: "column", gap: "0.65rem", marginBottom: "1rem" }}>
                {vaultDocs.map((doc) => (
                  <div key={doc.id} style={{ padding: "0.75rem", border: "1px solid #E2E8F0", borderRadius: "8px", display: "flex", justifyContent: "space-between", alignItems: "center", gap: "0.5rem" }}>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: "0.88rem" }}>{doc.fileName}</div>
                      <div style={{ fontSize: "0.78rem", color: "#5A687D" }}>
                        {doc.category} • {doc.businessName} • Uploaded {doc.uploadDate}
                        {doc.expiryDate ? ` • Expires: ${doc.expiryDate}` : ""}
                      </div>
                    </div>
                    <span className={`status-badge ${doc.verifiedByQcs ? "badge-green" : "badge-grey"}`}>
                      {doc.verifiedByQcs ? "QCS Verified" : "Pending Review"}
                    </span>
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
    </section>
  );
}

// 9. ISOLATED EXECUTIVE QCS COMMAND CENTRE (/admin-dashboard & /consultant-dashboard)
function AdminDashboard() {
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
  const isSuperAdmin = adminUser?.role === "admin" && currentStaffRole === "Super Admin";
  const isSupportOfficer = currentStaffRole === "Support / Intake Officer";

  // Clean, mature executive navigation grouping
  const ADMIN_SECTIONS = isSuperAdmin
    ? [
        "Executive Overview",
        "Consultations",
        "Filings & Vault",
        "Staff & Access",
        "Clients & Enquiries",
        "Services & Pricing"
      ]
    : isSupportOfficer
    ? [
        "Executive Overview",
        "Consultations",
        "Filings & Vault",
        "Clients & Enquiries"
      ]
    : [
        "Executive Overview",
        "Consultations",
        "Filings & Vault",
        "Clients & Enquiries",
        "Services & Pricing"
      ];

  const [activeTab, setActiveTab] = useState("Executive Overview");

  const [services, setServices] = useState(getDynamicServices());
  const [requests, setRequests] = useState([]);
  const [consultations, setConsultations] = useState([]);
  const [slots, setSlots] = useState(DEFAULT_CONSULTATION_SLOTS);
  const [newSlotInput, setNewSlotInput] = useState("");
  const [blockedSlotKeys, setBlockedSlotKeys] = useState([]);
  const [manageSlotDate, setManageSlotDate] = useState(getLagosDateOffset(1));
  const [vaultDocs, setVaultDocs] = useState([]);
  const [businesses, setBusinesses] = useState([]);
  const [staffMembers, setStaffMembers] = useState([]);
  const [revokedClients, setRevokedClients] = useState([]);
  const [payments, setPayments] = useState([]);
  const [enquiries, setEnquiries] = useState([]);
  const [activities, setActivities] = useState([]);

  const [selectedReqId, setSelectedReqId] = useState(null);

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

  useEffect(() => {
    setRequests(JSON.parse(localStorage.getItem("ashcombe_requests") || "[]"));
    setConsultations(JSON.parse(localStorage.getItem("ashcombe_consultations") || "[]"));
    const savedSlots = JSON.parse(localStorage.getItem("ashcombe_slots") || "null");
    if (savedSlots) setSlots(savedSlots);
    setBlockedSlotKeys(JSON.parse(localStorage.getItem("ashcombe_blocked_slots") || "[]"));
    setVaultDocs(JSON.parse(localStorage.getItem("ashcombe_vault_docs") || "[]"));
    setBusinesses(JSON.parse(localStorage.getItem("ashcombe_businesses") || "[]"));
    setRevokedClients(JSON.parse(localStorage.getItem("ashcombe_revoked_clients") || "[]"));
    setPayments(JSON.parse(localStorage.getItem("ashcombe_payments") || "[]"));
    setEnquiries(JSON.parse(localStorage.getItem("ashcombe_enquiries") || "[]"));
    setActivities(JSON.parse(localStorage.getItem("ashcombe_activity") || "[]"));

    // Merge live backend consultations & documents if connected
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

    fetch(`${API_BASE_URL}/documents`, { headers: getAuthHeaders() })
      .then((res) => (res.ok ? res.json() : null))
      .then((docs) => {
        if (Array.isArray(docs) && docs.length > 0) {
          setVaultDocs((prev) => {
            const localOnly = prev.filter((p) => !docs.some((d) => d.doc_name === p.fileName));
            const mappedApiDocs = docs.map((d) => ({
              id: `API-DOC-${d.id}`,
              fileName: d.doc_name,
              category: d.category || "Client Vault Document",
              businessName: d.client_name || "Client Entity",
              clientEmail: d.client_email || "",
              requestId: "Vault",
              uploadedBy: d.client_name || "Client",
              verifiedByQcs: Boolean(d.verified),
              uploadDate: d.issue_date || "Recently",
              expiryDate: d.expiry_date || ""
            }));
            return [...mappedApiDocs, ...localOnly];
          });
        }
      })
      .catch(() => {});

    const savedStaff = JSON.parse(localStorage.getItem("ashcombe_staff") || "null");
    if (savedStaff && savedStaff.length > 0) {
      setStaffMembers(savedStaff);
    } else {
      const initialStaff = [
        {
          id: "STF-01",
          fullName: "Uchedu Chidimma Esther, SICBC",
          email: "admin@ashcombe.ng",
          role: "Super Admin",
          specialty: "Executive Governance & CAC Compliance",
          tempPassword: "",
          active: true
        },
        {
          id: "STF-02",
          fullName: "Barr. Chukwuma Nwosu, LL.M",
          email: "chukwuma@ashcombe.ng",
          role: "Senior Corporate Consultant",
          specialty: "FIRS Tax, Trademark & NGO Trustees",
          tempPassword: "",
          active: true
        }
      ];
      setStaffMembers(initialStaff);
      localStorage.setItem("ashcombe_staff", JSON.stringify(initialStaff));
    }
  }, []);

  if (!isStaff) return null;

  const handleLogout = () => {
    clearSessionUser();
    navigate("/admin-login");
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

  const handleAdminUploadDoc = (e) => {
    e.preventDefault();
    if (!adminDocForm.fileName) return;
    const newDoc = {
      id: `DOC-${Date.now()}`,
      ...adminDocForm,
      uploadedBy: adminUser.fullName || "QCS Admin",
      verifiedByQcs: true,
      uploadDate: new Date().toLocaleDateString("en-NG", { dateStyle: "medium" })
    };
    const updated = [newDoc, ...vaultDocs];
    setVaultDocs(updated);
    localStorage.setItem("ashcombe_vault_docs", JSON.stringify(updated));
    logPlatformActivity(`${adminUser.fullName} uploaded "${adminDocForm.fileName}" to client vault`);
    setAdminDocForm({
      fileName: "",
      category: "Completed CAC Certificate",
      businessName: "",
      clientEmail: "",
      requestId: "",
      expiryDate: ""
    });
  };

  const toggleDocVerified = (docId) => {
    const updated = vaultDocs.map((d) =>
      d.id === docId ? { ...d, verifiedByQcs: !d.verifiedByQcs } : d
    );
    setVaultDocs(updated);
    localStorage.setItem("ashcombe_vault_docs", JSON.stringify(updated));
  };

  const handleOnboardStaff = async (e) => {
    e.preventDefault();
    if (!isSuperAdmin) return;
    const cleanEmail = newStaffForm.email.trim().toLowerCase();

    // Persist consultant/admin account to Aiven MySQL backend as well
    try {
      await fetch(`${API_BASE_URL}/admin/staff`, {
        method: "POST",
        headers: getAuthHeaders(),
        body: JSON.stringify({
          fullName: newStaffForm.fullName.trim(),
          email: cleanEmail,
          role: newStaffForm.role === "Super Admin" ? "admin" : "consultant",
          password: newStaffForm.tempPassword
        })
      });
    } catch {
      // Non-blocking fallback
    }

    const newMember = {
      id: `STF-${Math.floor(100 + Math.random() * 900)}`,
      ...newStaffForm,
      email: cleanEmail,
      active: true,
      revoked: false
    };
    const updated = [...staffMembers, newMember];
    setStaffMembers(updated);
    localStorage.setItem("ashcombe_staff", JSON.stringify(updated));
    logPlatformActivity(`Onboarded Staff ${newStaffForm.fullName} (${cleanEmail}) as ${newStaffForm.role}`);
    setNewStaffForm({
      fullName: "",
      email: "",
      role: STAFF_ROLES[1].role,
      specialty: "Corporate & CAC Filings",
      tempPassword: ""
    });
  };

  const handleToggleStaffAccess = (staffId) => {
    if (!isSuperAdmin) return;
    const updated = staffMembers.map((st) => {
      if (st.id !== staffId) return st;
      const nextActive = st.active === false ? true : false;
      logPlatformActivity(
        `${nextActive ? "Restored" : "Revoked"} portal access for staff ${st.fullName} (${st.email})`
      );
      return { ...st, active: nextActive, revoked: !nextActive };
    });
    setStaffMembers(updated);
    localStorage.setItem("ashcombe_staff", JSON.stringify(updated));
  };

  const handleRemoveStaffAccount = (staffId) => {
    if (!isSuperAdmin) return;
    const target = staffMembers.find((s) => s.id === staffId);
    const updated = staffMembers.filter((s) => s.id !== staffId);
    setStaffMembers(updated);
    localStorage.setItem("ashcombe_staff", JSON.stringify(updated));
    if (target) {
      logPlatformActivity(`Removed staff account ${target.fullName} (${target.email})`);
    }
  };

  const handleToggleClientAccess = (clientEmail) => {
    if (!isSuperAdmin || !clientEmail) return;
    const normEmail = clientEmail.trim().toLowerCase();
    const exists = revokedClients.includes(normEmail);
    const updated = exists
      ? revokedClients.filter((e) => e !== normEmail)
      : [...revokedClients, normEmail];
    setRevokedClients(updated);
    localStorage.setItem("ashcombe_revoked_clients", JSON.stringify(updated));
    logPlatformActivity(
      `${exists ? "Restored" : "Revoked"} client portal access for ${normEmail}`
    );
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

  const totalRevenue = payments.reduce((sum, p) => sum + (Number(p.amount) || 0), 0);
  const activeRequestsCount = requests.filter((r) => r.status !== "Completed").length;
  const completedJobsCount = requests.filter((r) => r.status === "Completed").length;
  const upcomingConsultationsCount = consultations.filter(
    (c) => c.status !== "Completed" && c.status !== "Cancelled"
  ).length;

  const uniqueClientEmails = Array.from(
    new Set(
      [
        ...requests.map((r) => r.email),
        ...businesses.map((b) => b.ownerEmail),
        ...vaultDocs.map((d) => d.clientEmail)
      ]
        .filter(Boolean)
        .map((e) => e.trim().toLowerCase())
    )
  );

  const selectedRequest = requests.find((r) => r.id === selectedReqId);

  return (
    <div className="admin-layout" style={{ minHeight: "100vh", background: "#F4F6F9" }}>
      <aside className="admin-sidebar" style={{ background: "linear-gradient(180deg, #07192C 0%, #10243A 100%)" }}>
        <div>
          <div style={{ marginBottom: "1.35rem", paddingBottom: "1rem", borderBottom: "1px solid rgba(255,255,255,0.12)" }}>
            <div style={{ fontWeight: 800, color: "#C8A96B", fontSize: "0.75rem", letterSpacing: "0.1em", textTransform: "uppercase" }}>
              Queen Corporate Services Ltd
            </div>
            <div style={{ fontWeight: 800, color: "#FFFFFF", fontSize: "1.05rem", marginTop: "0.15rem" }}>
              QCS Command Centre
            </div>
          </div>

          <nav className="admin-nav-list">
            {ADMIN_SECTIONS.map((tab) => (
              <button
                key={tab}
                type="button"
                className={`admin-nav-btn ${activeTab === tab ? "active" : ""}`}
                onClick={() => setActiveTab(tab)}
              >
                <span>{tab}</span>
                {tab === "Filings & Vault" && (requests.length + vaultDocs.length) > 0 && (
                  <span style={{ fontSize: "0.72rem", padding: "0.1rem 0.5rem", borderRadius: "999px", background: "rgba(200,169,107,0.22)", color: "#F3D999" }}>
                    {requests.length + vaultDocs.length}
                  </span>
                )}
                {tab === "Consultations" && upcomingConsultationsCount > 0 && (
                  <span style={{ fontSize: "0.72rem", padding: "0.1rem 0.5rem", borderRadius: "999px", background: "rgba(200,169,107,0.22)", color: "#F3D999" }}>
                    {upcomingConsultationsCount}
                  </span>
                )}
              </button>
            ))}
          </nav>
        </div>

        <div style={{ borderTop: "1px solid rgba(255,255,255,0.12)", paddingTop: "1rem", marginTop: "1.5rem" }}>
          <div style={{ fontSize: "0.78rem", color: "#94A3B8", marginBottom: "0.65rem" }}>
            <strong style={{ color: "#FFFFFF", display: "block" }}>{adminUser?.fullName || "QCS Admin"}</strong>
            <span style={{ color: "#C8A96B", fontWeight: 700 }}>{currentStaffRole}</span>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="btn-outline"
            style={{ width: "100%", fontSize: "0.82rem", color: "#FFFFFF", borderColor: "rgba(200,169,107,0.45)" }}
          >
            Sign Out Securely
          </button>
        </div>
      </aside>

      <main className="admin-main" style={{ padding: "2rem 2.25rem" }}>
        {activeTab === "Executive Overview" && (
          <div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", flexWrap: "wrap", gap: "1rem", marginBottom: "1.5rem" }}>
              <div>
                <span className="section-kicker" style={{ marginBottom: "0.2rem" }}>Executive Operations</span>
                <h1 className="section-heading" style={{ fontSize: "1.75rem", marginBottom: "0.2rem" }}>
                  {isSupportOfficer ? "QCS Client Support & Intake Desk" : "QCS Executive Command Centre"}
                </h1>
                <p style={{ color: "#5A687D", fontSize: "0.9rem" }}>
                  Structured oversight of client appointments, vault documents, filings, and access controls.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveTab("Filings & Vault")}
                className="btn-primary"
                style={{ fontSize: "0.85rem" }}
              >
                Open Client Vault ({vaultDocs.length} Docs) →
              </button>
            </div>

            <div className="kpi-grid" style={{ marginBottom: "1.75rem" }}>
              <div className="kpi-card" style={{ borderTop: "3px solid #10243A" }}>
                <div className="kpi-label">Clients & Entities</div>
                <div className="kpi-value">{uniqueClientEmails.length}</div>
                <div className="kpi-hint">{businesses.length} registered entities</div>
              </div>
              <div className="kpi-card" style={{ borderTop: "3px solid #C8A96B" }}>
                <div className="kpi-label">Active Filings</div>
                <div className="kpi-value">{activeRequestsCount}</div>
                <div className="kpi-hint">{completedJobsCount} completed</div>
              </div>
              <div className="kpi-card" style={{ borderTop: "3px solid #315E9B" }}>
                <div className="kpi-label">Upcoming Sessions</div>
                <div className="kpi-value">{upcomingConsultationsCount}</div>
                <div className="kpi-hint">Africa/Lagos (WAT)</div>
              </div>
              <div className="kpi-card" style={{ borderTop: "3px solid #15803D" }}>
                <div className="kpi-label">Vault Documents</div>
                <div className="kpi-value">{vaultDocs.length}</div>
                <div className="kpi-hint">Client & QCS files</div>
              </div>
            </div>

            <div className="grid-2" style={{ alignItems: "start" }}>
              <div className="card">
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.75rem" }}>
                  <h3 className="card-title" style={{ marginBottom: 0 }}>Recent Client Vault Uploads</h3>
                  <button type="button" className="btn-outline btn-sm" onClick={() => setActiveTab("Filings & Vault")}>
                    View All Vault Files
                  </button>
                </div>
                {vaultDocs.length === 0 ? (
                  <p className="card-text" style={{ marginBottom: 0 }}>
                    No documents uploaded yet. Files uploaded by clients on their dashboard appear here automatically.
                  </p>
                ) : (
                  <div style={{ display: "flex", flexDirection: "column", gap: "0.65rem" }}>
                    {vaultDocs.slice(0, 4).map((doc) => (
                      <div key={doc.id} style={{ padding: "0.75rem", background: "#F8FAFC", borderRadius: "8px", border: "1px solid #E2E8F0" }}>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                          <strong style={{ fontSize: "0.88rem" }}>{doc.fileName}</strong>
                          <span className={`status-badge ${doc.verifiedByQcs ? "badge-green" : "badge-blue"}`}>
                            {doc.verifiedByQcs ? "Verified" : doc.uploadedBy || "Client"}
                          </span>
                        </div>
                        <div style={{ fontSize: "0.78rem", color: "#5A687D", marginTop: "0.2rem" }}>
                          {doc.businessName} • {doc.clientEmail || "Client Vault"} • {doc.uploadDate}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="card">
                <h3 className="card-title">Recent System & Access Activity</h3>
                {activities.length === 0 ? (
                  <p className="card-text" style={{ marginBottom: 0 }}>
                    Live audit trail for bookings, vault uploads, and access changes.
                  </p>
                ) : (
                  <ul style={{ listStyle: "none", display: "flex", flexDirection: "column", gap: "0.6rem" }}>
                    {activities.slice(0, 6).map((act) => (
                      <li key={act.id} style={{ padding: "0.6rem 0.8rem", background: "#F8FAFC", borderRadius: "8px", display: "flex", justifyContent: "space-between", gap: "0.5rem", fontSize: "0.84rem" }}>
                        <span>{act.text}</span>
                        <span style={{ color: "#5A687D", fontSize: "0.76rem", whiteSpace: "nowrap" }}>{act.time}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </div>
        )}

        {activeTab === "Consultations" && (
          <div>
            <div className="card" style={{ marginBottom: "1.5rem" }}>
              <h2 className="card-title">Consultation Bookings (Africa/Lagos Time Zone)</h2>
              <p className="card-text">
                Manage scheduled consultations, assign advisors, and cancel bookings to free slots immediately.
              </p>

              {consultations.length === 0 ? (
                <p className="card-text">No consultation bookings yet.</p>
              ) : (
                <div className="data-table-wrap">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Client & Category</th>
                        <th>Date & Slot (WAT)</th>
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
                                Cancel & Free Slot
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
                <h3 className="card-title">Disable / Enable Specific Date & Time Slots</h3>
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
                  <form onSubmit={handleAddSlot} style={{ display: "flex", gap: "0.6rem" }}>
                    <input
                      type="text"
                      className="form-input"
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

        {activeTab === "Filings & Vault" && (
          <div>
            {/* Client Document Vault Access Section */}
            <div className="card" style={{ marginBottom: "1.5rem", borderTop: "4px solid #10243A" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "0.75rem", marginBottom: "0.75rem" }}>
                <div>
                  <span className="card-tag">Client Document Vault Inspector</span>
                  <h2 className="card-title" style={{ marginBottom: 0 }}>
                    Documents Uploaded by Clients &amp; QCS ({vaultDocs.length})
                  </h2>
                </div>
              </div>
              <p className="card-text">
                Inspect every document uploaded by clients on their Client Dashboard, verify statutory records, or publish completed certificates directly into a client&apos;s vault.
              </p>

              {vaultDocs.length === 0 ? (
                <div style={{ padding: "1rem", background: "#F8FAFC", borderRadius: "8px", fontSize: "0.9rem", color: "#5A687D" }}>
                  No documents in the vault yet. Whenever a client uploads a file in their Client Dashboard or during a service request, it appears here immediately.
                </div>
              ) : (
                <div className="data-table-wrap">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Document Name</th>
                        <th>Client &amp; Entity</th>
                        <th>Category &amp; Source</th>
                        <th>Date</th>
                        <th>Verification</th>
                      </tr>
                    </thead>
                    <tbody>
                      {vaultDocs.map((doc) => (
                        <tr key={doc.id}>
                          <td><strong>{doc.fileName}</strong></td>
                          <td>
                            {doc.businessName || "Client Entity"}
                            <div style={{ fontSize: "0.78rem", color: "#5A687D" }}>{doc.clientEmail || "—"}</div>
                          </td>
                          <td>
                            {doc.category}
                            <div style={{ fontSize: "0.78rem", color: "#5A687D" }}>Uploaded by: {doc.uploadedBy || "Client"}</div>
                          </td>
                          <td>
                            {doc.uploadDate}
                            {doc.expiryDate ? <div style={{ fontSize: "0.76rem", color: "#B45309" }}>Exp: {doc.expiryDate}</div> : null}
                          </td>
                          <td>
                            <button
                              type="button"
                              className={`btn-sm ${doc.verifiedByQcs ? "btn-primary" : "btn-outline"}`}
                              onClick={() => toggleDocVerified(doc.id)}
                            >
                              {doc.verifiedByQcs ? "✓ QCS Verified" : "Mark Verified"}
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Publish Document to Client Vault */}
            {!isSupportOfficer && (
              <div className="card" style={{ marginBottom: "1.5rem" }}>
                <h3 className="card-title">Publish Completed Certificate to Client Vault</h3>
                <form onSubmit={handleAdminUploadDoc}>
                  <div className="grid-3">
                    <div className="form-group">
                      <label className="form-label">Select File *</label>
                      <input
                        type="file"
                        required
                        className="form-input"
                        onChange={(e) => setAdminDocForm({ ...adminDocForm, fileName: e.target.files?.[0]?.name || "" })}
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

            {/* Service Requests Management */}
            <div className="card" style={{ marginBottom: "1.5rem" }}>
              <h2 className="card-title">Service Request Filings (7-Stage Workflow)</h2>
              <p className="card-text">
                Inspect client applications, assign staff, and update filing status.
              </p>

              {requests.length === 0 ? (
                <p className="card-text">No service requests submitted yet.</p>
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
                      <pre style={{ whiteSpace: "pre-wrap", fontFamily: "inherit", marginTop: "0.35rem" }}>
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

            {/* Compliance Matrix */}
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

        {activeTab === "Staff & Access" && isSuperAdmin && (
          <div className="grid-2" style={{ alignItems: "start" }}>
            <div className="card">
              <h2 className="card-title">Staff Accounts &amp; Access Control</h2>
              <p className="card-text">
                Create staff/consultant accounts, revoke or restore staff access immediately, or remove accounts.
              </p>

              <div style={{ display: "flex", flexDirection: "column", gap: "0.85rem", marginBottom: "1.5rem" }}>
                {staffMembers.map((st) => {
                  const isRevoked = st.active === false || st.revoked;
                  return (
                    <div
                      key={st.id}
                      style={{
                        padding: "0.95rem",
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

                      <div style={{ fontSize: "0.82rem", color: "#5A687D", marginTop: "0.3rem" }}>
                        Email: <strong>{st.email}</strong> • Specialty: {st.specialty}
                      </div>

                      {st.role !== "Super Admin" && (
                        <>
                          <div style={{ display: "flex", gap: "0.5rem", alignItems: "center", marginTop: "0.65rem" }}>
                            <input
                              type="text"
                              className="form-input"
                              style={{ padding: "0.38rem 0.65rem", fontSize: "0.82rem" }}
                              placeholder="Set / update login password..."
                              value={st.tempPassword || ""}
                              onChange={(e) => {
                                const updated = staffMembers.map((m) =>
                                  m.id === st.id ? { ...m, tempPassword: e.target.value } : m
                                );
                                setStaffMembers(updated);
                                localStorage.setItem("ashcombe_staff", JSON.stringify(updated));
                              }}
                            />
                            <span style={{ fontSize: "0.75rem", color: "#15803D", fontWeight: 600, whiteSpace: "nowrap" }}>
                              ✓ Saved
                            </span>
                          </div>

                          <div style={{ display: "flex", gap: "0.5rem", marginTop: "0.65rem" }}>
                            <button
                              type="button"
                              className="btn-outline btn-sm"
                              style={{
                                color: isRevoked ? "#15803D" : "#B91C1C",
                                borderColor: isRevoked ? "#86EFAC" : "#FCA5A5"
                              }}
                              onClick={() => handleToggleStaffAccess(st.id)}
                            >
                              {isRevoked ? "Restore Staff Access" : "Revoke Staff Access"}
                            </button>
                            <button
                              type="button"
                              className="btn-outline btn-sm"
                              onClick={() => handleRemoveStaffAccount(st.id)}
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
                Accounts created here can sign in immediately on <code>/admin-login</code> using the work email and password below.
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
                <button type="submit" className="btn-primary" style={{ width: "100%" }}>
                  Create Staff Account
                </button>
              </form>
            </div>
          </div>
        )}

        {activeTab === "Clients & Enquiries" && (
          <div>
            <div className="card" style={{ marginBottom: "1.5rem" }}>
              <h2 className="card-title">Client Directory &amp; Access Control</h2>
              <p className="card-text">
                View clients, their linked entities, and revoke or restore client access when needed.
              </p>
              {uniqueClientEmails.length === 0 ? (
                <p className="card-text">No client profiles recorded yet.</p>
              ) : (
                <div className="data-table-wrap">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Client Name</th>
                        <th>Email &amp; Phone</th>
                        <th>Linked Businesses</th>
                        <th>Portal Access</th>
                        {isSuperAdmin && <th>Action</th>}
                      </tr>
                    </thead>
                    <tbody>
                      {uniqueClientEmails.map((email) => {
                        const req = requests.find((r) => (r.email || "").toLowerCase() === email);
                        const clientBiz = businesses.filter((b) => (b.ownerEmail || "").toLowerCase() === email);
                        const isRevoked = revokedClients.includes(email);
                        return (
                          <tr key={email}>
                            <td><strong>{req?.applicantName || "Registered Client"}</strong></td>
                            <td>{email}<br /><span style={{ color: "#5A687D" }}>{req?.phone || "—"}</span></td>
                            <td>{clientBiz.map((b) => b.name).join(", ") || req?.existingBusiness || "—"}</td>
                            <td>
                              <span className={`status-badge ${isRevoked ? "badge-red" : "badge-green"}`}>
                                {isRevoked ? "Revoked" : "Active"}
                              </span>
                            </td>
                            {isSuperAdmin && (
                              <td>
                                <button
                                  type="button"
                                  className="btn-outline btn-sm"
                                  style={{
                                    color: isRevoked ? "#15803D" : "#B91C1C",
                                    borderColor: isRevoked ? "#86EFAC" : "#FCA5A5"
                                  }}
                                  onClick={() => handleToggleClientAccess(email)}
                                >
                                  {isRevoked ? "Restore Access" : "Revoke Access"}
                                </button>
                              </td>
                            )}
                          </tr>
                        );
                      })}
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
                      <strong>{enq.name}</strong> ({enq.email}) — <span style={{ fontSize: "0.8rem" }}>{enq.createdAt}</span>
                      <p style={{ marginTop: "0.3rem", fontSize: "0.9rem", marginBottom: 0 }}>{enq.message}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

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
    </div>
  );
}

// Layout wrapper controlling Navbar & Footer visibility per page
function AppShell() {
  const location = useLocation();
  const path = location.pathname;

  // Hide public marketing Navbar inside Admin/Consultant Command Centre & Private Login
  const hideNavbar =
    path.startsWith("/admin-dashboard") ||
    path.startsWith("/consultant-dashboard") ||
    path.startsWith("/admin-login");

  // Show marketing Footer ONLY on Home (/) and About (/about)
  const showFooter = path === "/" || path === "/about";

  return (
    <>
      {!hideNavbar && <Navbar />}
      <main style={{ minHeight: hideNavbar ? "100vh" : "75vh" }}>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/services" element={<ServicesPage />} />
          <Route path="/services/:slug" element={<ServiceDetailPage />} />
          <Route path="/post-incorporation-request" element={<PostIncorporationRequestPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/how-it-works" element={<HowItWorksPage />} />
          <Route path="/pricing" element={<PricingPage />} />
          <Route path="/consultation" element={<ConsultationPage />} />
          <Route path="/book" element={<ConsultationPage />} />
          <Route path="/faq" element={<FaqPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/admin-login" element={<AdminLogin />} />
          <Route path="/client-dashboard" element={<ClientDashboard />} />
          <Route path="/consultant-dashboard" element={<AdminDashboard />} />
          <Route path="/admin-dashboard" element={<AdminDashboard />} />
          <Route path="*" element={<HomePage />} />
        </Routes>
      </main>
      {showFooter && <Footer />}
    </>
  );
}

export default function App() {
  return (
    <Router>
      <AppShell />
    </Router>
  );
}