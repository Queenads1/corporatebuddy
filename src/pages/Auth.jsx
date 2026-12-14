import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";

const isLocalhost =
  typeof window !== "undefined" &&
  (window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1");

const API_BASE_URL =
  import.meta.env.VITE_API_URL ||
  (isLocalhost ? "http://localhost:5000/api" : "https://corporatebuddy-api.onrender.com/api");


// 1. Public Client Login (/login)
export function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [statusMsg, setStatusMsg] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) return;
    setLoading(true);
    setStatusMsg("");

    try {
      const res = await fetch(`${API_BASE_URL}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, role: "client" })
      });

      const data = await res.json();
      if (!res.ok) {
        setStatusMsg(data.message || "Login failed.");
        setLoading(false);
        return;
      }

      localStorage.setItem("ashcombe_token", data.token);
      localStorage.setItem("ashcombe_user", JSON.stringify(data.user));
      navigate("/client-dashboard");
    } catch (err) {
      setStatusMsg("Unable to reach the Ashcombe server right now. Please try again shortly.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container" style={{ maxWidth: "460px", padding: "4rem 1rem", minHeight: "75vh" }}>
      <div className="card">
        <span className="card-tag">Ashcombe by QCS</span>
        <h2 style={{ marginBottom: "0.5rem" }}>Welcome Back to Ashcombe by QCS</h2>
        <p style={{ color: "#5A687D", marginBottom: "1.5rem", fontSize: "0.94rem" }}>
          Sign in to view your compliance status, track active filings, and access your corporate document vault.
        </p>

        {statusMsg && (
          <p style={{ color: "#B91C1C", background: "#FEE2E2", padding: "0.7rem", borderRadius: "8px", marginBottom: "1rem", fontSize: "0.88rem" }}>
            {statusMsg}
          </p>
        )}

        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
          <div>
            <label className="form-label">Email Address</label>
            <input
              type="email"
              required
              className="form-input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="founder@company.ng"
            />
          </div>

          <div>
            <label className="form-label">Password</label>
            <input
              type="password"
              required
              className="form-input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
            />
          </div>

          <button type="submit" disabled={loading} className="btn-primary" style={{ padding: "0.85rem", marginTop: "0.4rem" }}>
            {loading ? "Signing In..." : "Sign In to Ashcombe"}
          </button>
        </form>

        <p style={{ marginTop: "1.25rem", textAlign: "center", fontSize: "0.9rem" }}>
          New business client? <Link to="/register" style={{ color: "#315E9B", fontWeight: 700 }}>Create Your Ashcombe Account</Link>
        </p>
      </div>
    </div>
  );
}

// 2. Public Client Registration (/register)
export function Register() {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [statusMsg, setStatusMsg] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setStatusMsg("");

    try {
      const res = await fetch(`${API_BASE_URL}/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fullName, email, password, role: "client" })
      });

      const data = await res.json();
      if (!res.ok) {
        setStatusMsg(data.message || "Registration failed.");
        setLoading(false);
        return;
      }

      localStorage.setItem("ashcombe_token", data.token);
      localStorage.setItem("ashcombe_user", JSON.stringify(data.user));
      navigate("/client-dashboard");
    } catch (err) {
      setStatusMsg("Unable to reach the Ashcombe server right now. Please try again shortly.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container" style={{ maxWidth: "480px", padding: "4rem 1rem", minHeight: "75vh" }}>
      <div className="card">
        <span className="card-tag">Queen Corporate Services Ltd</span>
        <h2 style={{ marginBottom: "0.5rem" }}>Create Your Ashcombe Business Account</h2>
        <p style={{ color: "#5A687D", marginBottom: "1.5rem", fontSize: "0.94rem" }}>
          Set up your workspace in minutes to request services, book consultations, and organize your company records in one secure place.
        </p>

        {statusMsg && (
          <p style={{ color: "#B91C1C", background: "#FEE2E2", padding: "0.7rem", borderRadius: "8px", marginBottom: "1rem", fontSize: "0.88rem" }}>
            {statusMsg}
          </p>
        )}

        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
          <div>
            <label className="form-label">Full Legal Name</label>
            <input
              type="text"
              required
              className="form-input"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Uchedu Chidinma Esther"
            />
          </div>

          <div>
            <label className="form-label">Email Address</label>
            <input
              type="email"
              required
              className="form-input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="founder@company.ng"
            />
          </div>

          <div>
            <label className="form-label">Password</label>
            <input
              type="password"
              required
              minLength={6}
              className="form-input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="At least 6 characters"
            />
          </div>

          <button type="submit" disabled={loading} className="btn-primary" style={{ padding: "0.85rem", marginTop: "0.4rem" }}>
            {loading ? "Creating Workspace..." : "Create Ashcombe Account"}
          </button>
        </form>

        <div className="ndpa-box">
          Your personal identification and corporate records are encrypted, stored privately, and processed strictly in compliance with the Nigeria Data Protection Act (NDPA).
        </div>

        <p style={{ marginTop: "1.25rem", textAlign: "center", fontSize: "0.9rem" }}>
          Already have an account? <Link to="/login" style={{ color: "#315E9B", fontWeight: 700 }}>Sign In</Link>
        </p>
      </div>
    </div>
  );
}

// 3. PRIVATE EXECUTIVE & STAFF ADMIN PORTAL (/admin-login)
export function AdminLogin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [statusMsg, setStatusMsg] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleAdminSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setStatusMsg("");

    // Check Sub-Admin / Customer Support / Consultant accounts created in Staff & Roles
    const onboardedStaff = JSON.parse(localStorage.getItem("ashcombe_staff") || "[]");
    const matchedStaff = onboardedStaff.find(
      (st) =>
        st.email?.toLowerCase() === email.trim().toLowerCase() &&
        st.tempPassword &&
        st.tempPassword === password
    );

    if (matchedStaff) {
      if (matchedStaff.active === false) {
        setStatusMsg("This staff account has been deactivated by Super Admin.");
        setLoading(false);
        return;
      }

      const staffSession = {
        id: matchedStaff.id,
        fullName: matchedStaff.fullName,
        email: matchedStaff.email,
        role: "admin",
        staffRole: matchedStaff.role,
        specialty: matchedStaff.specialty
      };

      localStorage.setItem("ashcombe_token", `staff-session-${matchedStaff.id}`);
      localStorage.setItem("ashcombe_user", JSON.stringify(staffSession));

      const existingLogs = JSON.parse(localStorage.getItem("ashcombe_activity") || "[]");
      const logEntry = {
        id: Date.now(),
        text: `${matchedStaff.fullName} (${matchedStaff.role}) signed in to QCS Control Centre`,
        time: new Date().toLocaleString("en-NG", { timeZone: "Africa/Lagos", dateStyle: "medium", timeStyle: "short" }) + " WAT"
      };
      localStorage.setItem("ashcombe_activity", JSON.stringify([logEntry, ...existingLogs.slice(0, 29)]));

      setLoading(false);
      navigate("/admin-dashboard");
      return;
    }

    // Otherwise check Super Admin in MySQL backend
    try {
      const res = await fetch(`${API_BASE_URL}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, role: "admin" })
      });

      const data = await res.json();
      if (!res.ok) {
        setStatusMsg(data.message || "Invalid QCS administrator or staff credentials.");
        setLoading(false);
        return;
      }

      localStorage.setItem("ashcombe_token", data.token);
      localStorage.setItem("ashcombe_user", JSON.stringify({ ...data.user, staffRole: "Super Admin" }));
      navigate("/admin-dashboard");
    } catch (err) {
      setStatusMsg("Unable to reach the Ashcombe server right now.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container" style={{ maxWidth: "460px", padding: "4rem 1rem", minHeight: "75vh" }}>
      <div className="card" style={{ border: "2px solid #10243A", boxShadow: "0 16px 32px rgba(16,36,58,0.12)" }}>
        <span className="card-tag" style={{ background: "#C8A96B", color: "#10243A" }}>
          PRIVATE QCS EXECUTIVE & STAFF PORTAL
        </span>
        <h2 style={{ marginTop: "0.4rem", marginBottom: "0.5rem" }}>Ashcombe by QCS Admin</h2>
        <p style={{ color: "#5A687D", marginBottom: "1.5rem", fontSize: "0.92rem" }}>
          Restricted access for authorized Queen Corporate Services Ltd administrators, consultants, and support officers.
        </p>

        {statusMsg && (
          <p style={{ color: "#B91C1C", background: "#FEE2E2", padding: "0.7rem", borderRadius: "8px", marginBottom: "1rem", fontSize: "0.88rem" }}>
            {statusMsg}
          </p>
        )}

        <form onSubmit={handleAdminSubmit} style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
          <div>
            <label className="form-label">QCS Staff / Admin Email</label>
            <input
              type="email"
              required
              className="form-input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="queen@ashcombebyqcs.com"
            />
          </div>

          <div>
            <label className="form-label">Password</label>
            <input
              type="password"
              required
              className="form-input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
            />
          </div>

          <button type="submit" disabled={loading} className="btn-primary" style={{ padding: "0.85rem", marginTop: "0.4rem" }}>
            {loading ? "Verifying..." : "Enter QCS Control Centre"}
          </button>
        </form>
      </div>
    </div>
  );
}