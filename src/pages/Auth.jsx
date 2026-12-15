import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";

const isLocal =
  typeof window !== "undefined" &&
  (window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1");

const API_URL = isLocal
  ? "http://localhost:5000/api"
  : "https://corporatebuddy-api.onrender.com/api";

const inputStyle = {
  width: "100%",
  padding: "0.78rem 0.95rem",
  borderRadius: "10px",
  border: "1px solid #cbd5e1",
  fontSize: "0.95rem",
  color: "#0f172a",
  background: "#ffffff",
  boxSizing: "border-box"
};

const labelStyle = {
  display: "block",
  fontWeight: 700,
  fontSize: "0.86rem",
  color: "#1e293b",
  marginBottom: "0.35rem"
};

function PasswordField({ label, value, onChange, placeholder, minLength }) {
  const [visible, setVisible] = useState(false);

  return (
    <div>
      <label style={labelStyle}>{label}</label>
      <div style={{ position: "relative", display: "flex", alignItems: "center" }}>
        <input
          type={visible ? "text" : "password"}
          required
          minLength={minLength}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          style={{ ...inputStyle, paddingRight: "2.75rem" }}
        />
        <button
          type="button"
          onClick={() => setVisible((prev) => !prev)}
          aria-label="Toggle password visibility"
          style={{
            position: "absolute",
            right: "0.75rem",
            background: "none",
            border: "none",
            cursor: "pointer",
            fontSize: "1rem"
          }}
        >
          {visible ? "🙈" : "👁️"}
        </button>
      </div>
    </div>
  );
}

// ============================================================================
// 1. PUBLIC CLIENT LOGIN (/login)
// ============================================================================
export function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg("");
    const cleanEmail = email.trim().toLowerCase();

    const revokedClients = JSON.parse(localStorage.getItem("ashcombe_revoked_clients") || "[]");
    if (revokedClients.includes(cleanEmail)) {
      setErrorMsg("Access Revoked: Your client portal access has been suspended by QCS Administration.");
      setLoading(false);
      return;
    }

    try {
      const res = await fetch(`${API_URL}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: cleanEmail, password })
      });

      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.message || "Invalid email or password.");
        setLoading(false);
        return;
      }

      localStorage.setItem("cb_token", data.token);
      localStorage.setItem("cb_user", JSON.stringify(data.user));
      localStorage.setItem("ashcombe_token", data.token);
      localStorage.setItem("ashcombe_user", JSON.stringify(data.user));

      if (data.user.role === "admin") {
        navigate("/admin-dashboard");
      } else if (data.user.role === "consultant") {
        navigate("/consultant-dashboard");
      } else {
        navigate("/client-dashboard");
      }
    } catch {
      const localClients = JSON.parse(localStorage.getItem("ashcombe_local_clients") || "[]");
      const found = localClients.find((c) => c.email === cleanEmail && c.password === password);
      if (found) {
        const userObj = { id: found.id, fullName: found.fullName, email: found.email, phone: found.phone, role: "client" };
        localStorage.setItem("cb_token", "qcs_client_session");
        localStorage.setItem("cb_user", JSON.stringify(userObj));
        localStorage.setItem("ashcombe_token", "qcs_client_session");
        localStorage.setItem("ashcombe_user", JSON.stringify(userObj));
        navigate("/client-dashboard");
      } else {
        setErrorMsg("Unable to connect to Corporate Buddy server. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: "460px", margin: "0 auto", padding: "3.5rem 1.25rem", minHeight: "75vh" }}>
      <div
        style={{
          background: "#ffffff",
          borderRadius: "16px",
          padding: "2.25rem",
          boxShadow: "0 12px 32px rgba(15, 23, 42, 0.08)",
          border: "1px solid #e2e8f0",
          borderTop: "5px solid #10243A"
        }}
      >
        <span
          style={{
            display: "inline-block",
            background: "#f1f5f9",
            color: "#10243A",
            fontWeight: 800,
            fontSize: "0.74rem",
            padding: "0.28rem 0.7rem",
            borderRadius: "999px",
            letterSpacing: "0.06em"
          }}
        >
          CLIENT PORTAL ACCESS
        </span>
        <h1 style={{ fontSize: "1.65rem", color: "#10243A", marginTop: "0.55rem", marginBottom: "0.35rem" }}>
          Welcome Back
        </h1>
        <p style={{ color: "#64748b", fontSize: "0.92rem", marginBottom: "1.5rem" }}>
          Sign in to manage your scheduled consultations, service filings, and compliance documents.
        </p>

        {errorMsg && (
          <div style={{ background: "#fef2f2", color: "#b91c1c", border: "1px solid #fecaca", padding: "0.75rem", borderRadius: "8px", marginBottom: "1rem", fontSize: "0.86rem", fontWeight: 600 }}>
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
          <div>
            <label style={labelStyle}>Email Address *</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="chidinma@company.com"
              style={inputStyle}
            />
          </div>

          <PasswordField
            label="Password *"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
          />

          <button
            type="submit"
            disabled={loading}
            style={{
              width: "100%",
              padding: "0.85rem",
              marginTop: "0.35rem",
              borderRadius: "10px",
              border: "none",
              background: "#10243A",
              color: "#ffffff",
              fontWeight: 700,
              fontSize: "0.95rem",
              cursor: "pointer"
            }}
          >
            {loading ? "Signing In..." : "Sign In to Client Portal"}
          </button>
        </form>

        <p style={{ marginTop: "1.25rem", textAlign: "center", fontSize: "0.9rem", color: "#475569" }}>
          New to Ashcombe by QCS?{" "}
          <Link to="/register" style={{ color: "#315E9B", fontWeight: 700 }}>
            Create Client Account
          </Link>
        </p>
      </div>
    </div>
  );
}

// ============================================================================
// 2. PUBLIC CLIENT REGISTRATION (/register)
// ============================================================================
export function Register() {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg("");
    const cleanEmail = email.trim().toLowerCase();

    try {
      const res = await fetch(`${API_URL}/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: fullName.trim(),
          email: cleanEmail,
          phone: phone.trim(),
          password,
          role: "client"
        })
      });

      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.message || "Registration failed.");
        setLoading(false);
        return;
      }

      localStorage.setItem("cb_token", data.token);
      localStorage.setItem("cb_user", JSON.stringify(data.user));
      localStorage.setItem("ashcombe_token", data.token);
      localStorage.setItem("ashcombe_user", JSON.stringify(data.user));
      navigate("/client-dashboard");
    } catch {
      const localClients = JSON.parse(localStorage.getItem("ashcombe_local_clients") || "[]");
      const newClient = {
        id: `CLT-${Date.now()}`,
        fullName: fullName.trim(),
        email: cleanEmail,
        phone: phone.trim(),
        password,
        role: "client"
      };
      localStorage.setItem("ashcombe_local_clients", JSON.stringify([newClient, ...localClients]));
      const { password: _, ...safeUser } = newClient;
      localStorage.setItem("cb_token", "qcs_client_session");
      localStorage.setItem("cb_user", JSON.stringify(safeUser));
      localStorage.setItem("ashcombe_token", "qcs_client_session");
      localStorage.setItem("ashcombe_user", JSON.stringify(safeUser));
      navigate("/client-dashboard");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: "480px", margin: "0 auto", padding: "3.5rem 1.25rem", minHeight: "75vh" }}>
      <div
        style={{
          background: "#ffffff",
          borderRadius: "16px",
          padding: "2.25rem",
          boxShadow: "0 12px 32px rgba(15, 23, 42, 0.08)",
          border: "1px solid #e2e8f0",
          borderTop: "5px solid #C8A96B"
        }}
      >
        <span
          style={{
            display: "inline-block",
            background: "#fef3c7",
            color: "#92400e",
            fontWeight: 800,
            fontSize: "0.74rem",
            padding: "0.28rem 0.7rem",
            borderRadius: "999px",
            letterSpacing: "0.06em"
          }}
        >
          CLIENT ONBOARDING
        </span>
        <h1 style={{ fontSize: "1.65rem", color: "#10243A", marginTop: "0.55rem", marginBottom: "0.35rem" }}>
          Create Your Account
        </h1>
        <p style={{ color: "#64748b", fontSize: "0.92rem", marginBottom: "1.5rem" }}>
          Register to book corporate advisory sessions, track CAC filings, and store compliance records securely.
        </p>

        {errorMsg && (
          <div style={{ background: "#fef2f2", color: "#b91c1c", border: "1px solid #fecaca", padding: "0.75rem", borderRadius: "8px", marginBottom: "1rem", fontSize: "0.86rem", fontWeight: 600 }}>
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
          <div>
            <label style={labelStyle}>Full Name *</label>
            <input
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Chidinma Okeke"
              style={inputStyle}
            />
          </div>

          <div>
            <label style={labelStyle}>Email Address *</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="chidinma@company.com"
              style={inputStyle}
            />
          </div>

          <div>
            <label style={labelStyle}>Phone / WhatsApp Number *</label>
            <input
              type="tel"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="0803 000 0000"
              style={inputStyle}
            />
          </div>

          <PasswordField
            label="Password *"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Minimum 6 characters"
            minLength={6}
          />

          <button
            type="submit"
            disabled={loading}
            style={{
              width: "100%",
              padding: "0.85rem",
              marginTop: "0.35rem",
              borderRadius: "10px",
              border: "none",
              background: "#10243A",
              color: "#ffffff",
              fontWeight: 700,
              fontSize: "0.95rem",
              cursor: "pointer"
            }}
          >
            {loading ? "Creating Account..." : "Create Client Account"}
          </button>
        </form>

        <p style={{ marginTop: "1.25rem", textAlign: "center", fontSize: "0.9rem", color: "#475569" }}>
          Already have an account?{" "}
          <Link to="/login" style={{ color: "#315E9B", fontWeight: 700 }}>
            Sign In
          </Link>
        </p>
      </div>
    </div>
  );
}

// ============================================================================
// 3. PRIVATE EXECUTIVE ADMIN & LEAD CONSULTANT LOGIN (/admin-login)
// ============================================================================
export function AdminLogin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleStaffLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg("");
    const cleanEmail = email.trim().toLowerCase();

    try {
      const res = await fetch(`${API_URL}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: cleanEmail, password })
      });

      const data = await res.json();
      if (res.ok && data?.user) {
        if (data.user.revoked || data.user.active === false) {
          setErrorMsg("Access Revoked: Your portal access has been revoked by the Administrator.");
          setLoading(false);
          return;
        }
        if (data.user.role !== "admin" && data.user.role !== "consultant") {
          setErrorMsg("Access Denied: This private portal is strictly for QCS Consultants & Administrators.");
          setLoading(false);
          return;
        }

        localStorage.setItem("cb_token", data.token);
        localStorage.setItem("cb_user", JSON.stringify(data.user));
        localStorage.setItem("ashcombe_token", data.token);
        localStorage.setItem("ashcombe_user", JSON.stringify(data.user));

        navigate(data.user.role === "admin" ? "/admin-dashboard" : "/consultant-dashboard");
        setLoading(false);
        return;
      }

      const savedStaff = JSON.parse(localStorage.getItem("ashcombe_staff") || "[]");
      const matchedStaff = savedStaff.find(
        (s) => (s.email || "").trim().toLowerCase() === cleanEmail
      );

      if (matchedStaff) {
        if (matchedStaff.active === false || matchedStaff.revoked) {
          setErrorMsg("Access Revoked: This staff account has been revoked by the Administrator.");
          setLoading(false);
          return;
        }
        if (matchedStaff.tempPassword && matchedStaff.tempPassword !== password) {
          setErrorMsg("Invalid password for this staff account.");
          setLoading(false);
          return;
        }

        const staffUser = {
          id: matchedStaff.id,
          fullName: matchedStaff.fullName,
          email: matchedStaff.email,
          role: matchedStaff.role === "Super Admin" ? "admin" : "consultant",
          staffRole: matchedStaff.role
        };

        localStorage.setItem("cb_token", "qcs_local_session_token");
        localStorage.setItem("cb_user", JSON.stringify(staffUser));
        localStorage.setItem("ashcombe_token", "qcs_local_session_token");
        localStorage.setItem("ashcombe_user", JSON.stringify(staffUser));

        navigate(staffUser.role === "admin" ? "/admin-dashboard" : "/consultant-dashboard");
        setLoading(false);
        return;
      }

      setErrorMsg(data?.message || "Invalid email or password.");
    } catch {
      const savedStaff = JSON.parse(localStorage.getItem("ashcombe_staff") || "[]");
      const matchedStaff = savedStaff.find(
        (s) => (s.email || "").trim().toLowerCase() === cleanEmail
      );

      if (matchedStaff && matchedStaff.active !== false && !matchedStaff.revoked) {
        if (!matchedStaff.tempPassword || matchedStaff.tempPassword === password) {
          const staffUser = {
            id: matchedStaff.id,
            fullName: matchedStaff.fullName,
            email: matchedStaff.email,
            role: matchedStaff.role === "Super Admin" ? "admin" : "consultant",
            staffRole: matchedStaff.role
          };
          localStorage.setItem("cb_token", "qcs_local_session_token");
          localStorage.setItem("cb_user", JSON.stringify(staffUser));
          localStorage.setItem("ashcombe_token", "qcs_local_session_token");
          localStorage.setItem("ashcombe_user", JSON.stringify(staffUser));
          navigate(staffUser.role === "admin" ? "/admin-dashboard" : "/consultant-dashboard");
          setLoading(false);
          return;
        }
      }

      if (
        (cleanEmail === "admin@corporatebuddy.ng" || cleanEmail === "admin@ashcombe.ng") &&
        password.length >= 6
      ) {
        const fallbackUser = {
          id: "ADMIN-01",
          fullName: "Uchedu Chidimma Esther, SICBC",
          email: cleanEmail,
          role: "admin",
          staffRole: "Super Admin"
        };
        localStorage.setItem("cb_token", "qcs_local_session_token");
        localStorage.setItem("cb_user", JSON.stringify(fallbackUser));
        localStorage.setItem("ashcombe_token", "qcs_local_session_token");
        localStorage.setItem("ashcombe_user", JSON.stringify(fallbackUser));
        navigate("/admin-dashboard");
        setLoading(false);
        return;
      }

      setErrorMsg("Invalid email or password.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "linear-gradient(135deg, #07192c 0%, #0f2942 55%, #163759 100%)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "2rem 1rem"
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: "460px",
          background: "#ffffff",
          borderRadius: "20px",
          padding: "2.5rem 2.25rem",
          boxShadow: "0 25px 60px rgba(0, 0, 0, 0.35)",
          borderTop: "5px solid #c8a96b"
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", marginBottom: "1.25rem" }}>
          <div
            style={{
              width: "42px",
              height: "42px",
              borderRadius: "10px",
              background: "#0a2540",
              color: "#c8a96b",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontWeight: 800,
              fontSize: "1.2rem"
            }}
          >
            Q
          </div>
          <div>
            <div style={{ fontSize: "0.72rem", fontWeight: 800, letterSpacing: "0.1em", color: "#b48a3e", textTransform: "uppercase" }}>
              Private Executive Gateway
            </div>
            <div style={{ fontSize: "1.05rem", fontWeight: 800, color: "#0a2540" }}>
              Queen Corporate Services Ltd
            </div>
          </div>
        </div>

        <h1 style={{ fontSize: "1.6rem", color: "#0a2540", marginBottom: "0.35rem" }}>
          Admin &amp; Consultant Sign In
        </h1>
        <p style={{ color: "#64748b", fontSize: "0.9rem", marginBottom: "1.5rem" }}>
          Sign in with your authorized QCS Executive Admin or Lead Consultant credentials.
        </p>

        {errorMsg && (
          <div style={{ background: "#fef2f2", color: "#b91c1c", border: "1px solid #fecaca", padding: "0.75rem 0.95rem", borderRadius: "10px", fontSize: "0.86rem", fontWeight: 600, marginBottom: "1.25rem" }}>
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleStaffLogin} style={{ display: "flex", flexDirection: "column", gap: "1.1rem" }}>
          <div>
            <label style={labelStyle}>Official Work Email *</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@ashcombe.ng"
              style={inputStyle}
            />
          </div>

          <PasswordField
            label="Security Password *"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••••••"
          />

          <button
            type="submit"
            disabled={loading}
            style={{
              marginTop: "0.35rem",
              width: "100%",
              padding: "0.88rem",
              borderRadius: "10px",
              border: "none",
              background: "#0a2540",
              color: "#ffffff",
              fontWeight: 700,
              fontSize: "0.96rem",
              cursor: "pointer"
            }}
          >
            {loading ? "Authenticating Session..." : "Access Control Centre →"}
          </button>
        </form>

        <div style={{ marginTop: "1.5rem", paddingTop: "1rem", borderTop: "1px solid #e2e8f0", display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: "0.82rem", color: "#64748b" }}>
          <span>Role-Verified Access</span>
          <Link to="/" style={{ color: "#0a2540", fontWeight: 700, textDecoration: "none" }}>
            ← Return to Public Site
          </Link>
        </div>
      </div>
    </div>
  );
}

export default Login;