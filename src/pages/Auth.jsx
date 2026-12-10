import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";

// Backend API Base URL for Corporate Buddy (Port 5000)
const API_BASE_URL = "http://localhost:5000/api";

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

      localStorage.setItem("cb_token", data.token);
      localStorage.setItem("cb_user", JSON.stringify(data.user));
      navigate("/client-dashboard");
    } catch (err) {
      setStatusMsg("Cannot reach Corporate Buddy backend on Port 5000.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container" style={{ maxWidth: "440px", padding: "4rem 1rem", minHeight: "75vh" }}>
      <div style={{ background: "#fff", padding: "2rem", borderRadius: "12px", border: "1px solid #e2e8f0" }}>
        <h2 style={{ marginBottom: "0.5rem" }}>Client Portal Login</h2>
        <p style={{ color: "#64748b", marginBottom: "1.5rem" }}>
          Access your Corporate Buddy filings, CAC records & compliance dashboard
        </p>

        {statusMsg && (
          <p style={{ color: "#dc2626", background: "#fef2f2", padding: "0.65rem", borderRadius: "8px", marginBottom: "1rem", fontSize: "0.9rem" }}>
            {statusMsg}
          </p>
        )}

        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
          <div>
            <label style={{ display: "block", fontWeight: 600, marginBottom: "0.35rem" }}>Email Address</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="founder@company.ng"
              style={{ width: "100%", padding: "0.75rem", borderRadius: "8px", border: "1px solid #cbd5e1" }}
            />
          </div>

          <div>
            <label style={{ display: "block", fontWeight: 600, marginBottom: "0.35rem" }}>Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              style={{ width: "100%", padding: "0.75rem", borderRadius: "8px", border: "1px solid #cbd5e1" }}
            />
          </div>

          <button type="submit" disabled={loading} className="btn-primary" style={{ padding: "0.8rem", marginTop: "0.5rem" }}>
            {loading ? "Signing In..." : "Log In to Client Portal"}
          </button>
        </form>

        <p style={{ marginTop: "1.25rem", textAlign: "center", fontSize: "0.9rem" }}>
          New business client? <Link to="/register" style={{ color: "#f97316", fontWeight: 600 }}>Create Client Account</Link>
        </p>
      </div>
    </div>
  );
}

// 2. Public Client Registration (/register — Admin role completely excluded)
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

      localStorage.setItem("cb_token", data.token);
      localStorage.setItem("cb_user", JSON.stringify(data.user));
      navigate("/client-dashboard");
    } catch (err) {
      setStatusMsg("Cannot reach Corporate Buddy backend on Port 5000.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container" style={{ maxWidth: "460px", padding: "4rem 1rem", minHeight: "75vh" }}>
      <div style={{ background: "#fff", padding: "2rem", borderRadius: "12px", border: "1px solid #e2e8f0" }}>
        <h2 style={{ marginBottom: "0.5rem" }}>Create Client Account</h2>
        <p style={{ color: "#64748b", marginBottom: "1.5rem" }}>
          Register your business profile with Corporate Buddy
        </p>

        {statusMsg && (
          <p style={{ color: "#dc2626", background: "#fef2f2", padding: "0.65rem", borderRadius: "8px", marginBottom: "1rem", fontSize: "0.9rem" }}>
            {statusMsg}
          </p>
        )}

        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
          <div>
            <label style={{ display: "block", fontWeight: 600, marginBottom: "0.35rem" }}>Full Name</label>
            <input
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Uchedu Chidinma Esther"
              style={{ width: "100%", padding: "0.75rem", borderRadius: "8px", border: "1px solid #cbd5e1" }}
            />
          </div>

          <div>
            <label style={{ display: "block", fontWeight: 600, marginBottom: "0.35rem" }}>Email Address</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="founder@company.ng"
              style={{ width: "100%", padding: "0.75rem", borderRadius: "8px", border: "1px solid #cbd5e1" }}
            />
          </div>

          <div>
            <label style={{ display: "block", fontWeight: 600, marginBottom: "0.35rem" }}>Password</label>
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="At least 6 characters"
              style={{ width: "100%", padding: "0.75rem", borderRadius: "8px", border: "1px solid #cbd5e1" }}
            />
          </div>

          <button type="submit" disabled={loading} className="btn-primary" style={{ padding: "0.8rem", marginTop: "0.5rem" }}>
            {loading ? "Creating Account..." : "Get Started"}
          </button>
        </form>

        <p style={{ marginTop: "1.25rem", textAlign: "center", fontSize: "0.9rem" }}>
          Already registered? <Link to="/login" style={{ color: "#f97316", fontWeight: 600 }}>Client Login</Link>
        </p>
      </div>
    </div>
  );
}

// 3. DEDICATED PRIVATE EXECUTIVE ADMIN PORTAL (/admin-login)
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

    try {
      const res = await fetch(`${API_BASE_URL}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, role: "admin" })
      });

      const data = await res.json();
      if (!res.ok) {
        setStatusMsg(data.message || "Invalid executive administrator credentials.");
        setLoading(false);
        return;
      }

      localStorage.setItem("cb_token", data.token);
      localStorage.setItem("cb_user", JSON.stringify(data.user));
      navigate("/admin-dashboard");
    } catch (err) {
      setStatusMsg("Cannot reach Corporate Buddy backend on Port 5000.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container" style={{ maxWidth: "440px", padding: "4rem 1rem", minHeight: "75vh" }}>
      <div style={{ background: "#fff", padding: "2rem", borderRadius: "12px", border: "2px solid #0a2540", boxShadow: "0 16px 32px rgba(10,37,64,0.1)" }}>
        <span className="course-badge">PRIVATE EXECUTIVE PORTAL</span>
        <h2 style={{ marginTop: "0.4rem", marginBottom: "0.5rem" }}>Corporate Buddy Admin</h2>
        <p style={{ color: "#64748b", marginBottom: "1.5rem" }}>
          Restricted access for authorized Corporate Buddy administrators
        </p>

        {statusMsg && (
          <p style={{ color: "#dc2626", background: "#fef2f2", padding: "0.65rem", borderRadius: "8px", marginBottom: "1rem", fontSize: "0.9rem" }}>
            {statusMsg}
          </p>
        )}

        <form onSubmit={handleAdminSubmit} style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
          <div>
            <label style={{ display: "block", fontWeight: 600, marginBottom: "0.35rem" }}>Admin Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@corporatebuddy.ng"
              style={{ width: "100%", padding: "0.75rem", borderRadius: "8px", border: "1px solid #cbd5e1" }}
            />
          </div>

          <div>
            <label style={{ display: "block", fontWeight: 600, marginBottom: "0.35rem" }}>Admin Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              style={{ width: "100%", padding: "0.75rem", borderRadius: "8px", border: "1px solid #cbd5e1" }}
            />
          </div>

          <button type="submit" disabled={loading} className="btn-primary" style={{ padding: "0.8rem", marginTop: "0.5rem" }}>
            {loading ? "Verifying..." : "Enter Executive Portal"}
          </button>
        </form>
      </div>
    </div>
  );
}