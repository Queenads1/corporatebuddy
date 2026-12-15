import { useState, useEffect } from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Link,
  useParams,
  useSearchParams,
  useLocation
} from "react-router-dom";
import {
  WHY_PILLARS,
  POST_INCORPORATION_ITEMS,
  POST_INC_FILTER_PILLS,
  HOW_IT_WORKS_STEPS,
  PRICING_PLANS,
  CONSULTATION_CATEGORIES,
  DEFAULT_CONSULTATION_SLOTS,
  FAQ_ITEMS
} from "./data/ashcombeData";
import { Login, Register, AdminLogin } from "./pages/Auth";
import ClientDashboard from "./pages/ClientDashboard";
import AdminDashboard from "./pages/AdminDashboard";
import { API_BASE_URL, getAuthHeaders } from "./api";
import {
  VERIFIED_ADVISORS,
  getSessionUser,
  getDynamicServices,
  getLagosDateOffset,
  formatReadableDate,
  logPlatformActivity,
  readFileAsDataUrl,
  saveVaultDocsLocally,
  createRefId,
  createTimeId
} from "./utils/portalHelpers";
import { useNavigate } from "react-router-dom";

// Shared Responsive Navbar with Hamburger (☰) & Close (✕) Drawer
function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();
  const user = getSessionUser();
  const isStaff = user?.role === "admin" || user?.role === "consultant";
  const workspaceRoute =
    user?.role === "admin"
      ? "/admin-dashboard"
      : user?.role === "consultant"
      ? "/consultant-dashboard"
      : "/client-dashboard";

  const closeMenu = () => setMenuOpen(false);
  const isActive = (path) => (path === "/" ? location.pathname === "/" : location.pathname.startsWith(path));

  const navItems = [
    { to: "/", label: "Home" },
    { to: "/services", label: "Services" },
    { to: "/how-it-works", label: "How It Works" },
    { to: "/pricing", label: "Pricing" },
    { to: "/consultation", label: "Consultants" },
    { to: "/about", label: "About QCS" },
    { to: "/faq", label: "FAQ" },
    { to: "/contact", label: "Contact" }
  ];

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
          {navItems.map((item) => (
            <Link key={item.to} to={item.to} className={`nav-link ${isActive(item.to) ? "active" : ""}`}>
              {item.label}
            </Link>
          ))}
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
          {navItems.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className={`nav-link ${isActive(item.to) ? "active" : ""}`}
              onClick={closeMenu}
            >
              {item.label}
            </Link>
          ))}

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
  const [uploadedFileObj, setUploadedFileObj] = useState(null);
  const [submittedMsg, setSubmittedMsg] = useState("");

  const handleDynamicChange = (fieldName, value) => {
    setDynamicValues((prev) => ({ ...prev, [fieldName]: value }));
  };

  const handleFileAttach = async (e) => {
    const file = e.target.files?.[0];
    if (!file) {
      setUploadedFileName("");
      setUploadedFileObj(null);
      return;
    }
    setUploadedFileName(file.name);
    const parsed = await readFileAsDataUrl(file);
    setUploadedFileObj(parsed);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const existingRequests = JSON.parse(localStorage.getItem("ashcombe_requests") || "[]");
    const reqId = createRefId("QCS");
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
      let dbDocId = null;
      try {
        const docRes = await fetch(`${API_BASE_URL}/documents`, {
          method: "POST",
          headers: getAuthHeaders(),
          body: JSON.stringify({
            docName: uploadedFileName,
            category: "Client Intake Document",
            businessName: applicant.existingBusiness || applicant.fullName,
            mimeType: uploadedFileObj?.mimeType || "",
            fileSize: uploadedFileObj?.fileSize || 0,
            fileData: uploadedFileObj?.fileData || "",
            uploadedBy: applicant.fullName || "Client"
          })
        });
        if (docRes.ok) {
          const savedDoc = await docRes.json();
          dbDocId = savedDoc.id;
        }
      } catch {
        // Non-blocking fallback
      }

      const existingDocs = JSON.parse(localStorage.getItem("ashcombe_vault_docs") || "[]");
      const newDoc = {
        id: dbDocId ? `API-DOC-${dbDocId}` : createTimeId("DOC"),
        dbId: dbDocId,
        fileName: uploadedFileName,
        category: "Client Intake Document",
        businessName: applicant.existingBusiness || applicant.fullName,
        clientEmail: applicant.email,
        requestId: reqId,
        uploadedBy: applicant.fullName || "Client",
        verifiedByQcs: false,
        uploadDate: new Date().toLocaleDateString("en-NG", { dateStyle: "medium" }),
        expiryDate: "",
        mimeType: uploadedFileObj?.mimeType || "",
        fileSize: uploadedFileObj?.fileSize || 0,
        fileData: uploadedFileObj?.fileData || "",
        hasFile: Boolean(uploadedFileObj?.fileData)
      };
      saveVaultDocsLocally([newDoc, ...existingDocs]);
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
                    onChange={handleFileAttach}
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
    let finalBookingId = createRefId("CONS");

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