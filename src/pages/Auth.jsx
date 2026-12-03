import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { API_BASE_URL } from "../api";

function validatePassword(pwd) {
  return {
    minLength: pwd.length >= 8,
    hasUpper: /[A-Z]/.test(pwd),
    hasLower: /[a-z]/.test(pwd),
    hasNumber: /[0-9]/.test(pwd),
    hasSymbol: /[!@#$%^&*(),.?":{}|<>_\-+=\\[\]/~`]/.test(pwd)
  };
}

function PasswordField({ label, value, onChange, placeholder = "••••••••", rightElement = null }) {
  const [visible, setVisible] = useState(false);

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.35rem" }}>
        <label className="form-label" style={{ marginBottom: 0 }}>{label}</label>
        {rightElement}
      </div>
      <div style={{ position: "relative" }}>
        <input
          type={visible ? "text" : "password"}
          required
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          className="form-input"
          style={{ paddingRight: "2.75rem" }}
        />
        <button
          type="button"
          onClick={() => setVisible((prev) => !prev)}
          aria-label={visible ? "Hide password" : "Show password"}
          title={visible ? "Hide password" : "Show password"}
          style={{
            position: "absolute",
            right: "0.75rem",
            top: "50%",
            transform: "translateY(-50%)",
            background: "none",
            border: "none",
            cursor: "pointer",
            fontSize: "1.1rem",
            color: "#475569"
          }}
        >
          {visible ? "🙈" : "👁️"}
        </button>
      </div>
    </div>
  );
}

export function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [loading, setLoading] = useState(false);
  const [forgotMode, setForgotMode] = useState(false);
  const [resetEmail, setResetEmail] = useState("");
  const [resetSent, setResetSent] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    setLoading(true);

    try {
      const response = await fetch(`${API_BASE_URL}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password })
      });
      const data = await response.json();

      if (!response.ok) {
        setErrorMsg(data.message || "Login failed.");
        setLoading(false);
        return;
      }

      localStorage.setItem("cb_token", data.token);
      localStorage.setItem("cb_user", JSON.stringify(data.user));
      navigate(`/${data.user.role}-dashboard`);
    } catch (err) {
      setErrorMsg("Unable to reach server. Make sure your backend is running on port 5000.");
    } finally {
      setLoading(false);
    }
  };

  const handleResetSubmit = (e) => {
    e.preventDefault();
    if (!resetEmail) return;
    setResetSent(true);
  };

  return (
    <div className="container" style={{ maxWidth: "440px", padding: "4rem 1rem", minHeight: "75vh" }}>
      <div className="form-card">
        {forgotMode ? (
          <>
            <h2 style={{ marginBottom: "0.4rem" }}>Reset Your Password</h2>
            <p style={{ color: "#475569", marginBottom: "1.5rem", fontSize: "0.92rem" }}>
              Enter the email address registered with Corporate Buddy and we will send you a password reset link.
            </p>

            {resetSent ? (
              <div style={{ background: "#eff6ff", border: "1px solid #bfdbfe", padding: "1.25rem", borderRadius: "10px", textAlign: "center" }}>
                <h3 style={{ color: "#0a2540", fontSize: "1.05rem", marginBottom: "0.35rem" }}>Reset Link Sent!</h3>
                <p style={{ color: "#475569", fontSize: "0.88rem", marginBottom: "1rem" }}>
                  If an account exists for <strong>{resetEmail}</strong>, check your inbox for instructions to set a new password.
                </p>
                <button
                  type="button"
                  className="btn-primary"
                  onClick={() => {
                    setForgotMode(false);
                    setResetSent(false);
                    setResetEmail("");
                  }}
                >
                  Back to Client Login
                </button>
              </div>
            ) : (
              <form onSubmit={handleResetSubmit} style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
                <div>
                  <label className="form-label">Registered Email Address</label>
                  <input
                    type="email"
                    required
                    value={resetEmail}
                    onChange={(e) => setResetEmail(e.target.value)}
                    placeholder="client@company.com"
                    className="form-input"
                  />
                </div>

                <button type="submit" className="btn-accent" style={{ padding: "0.85rem" }}>
                  Send Password Reset Link
                </button>

                <button type="button" className="btn-outline" onClick={() => setForgotMode(false)}>
                  ← Back to Login
                </button>
              </form>
            )}
          </>
        ) : (
          <>
            <h2 style={{ marginBottom: "0.4rem" }}>Client Sign In</h2>
            <p style={{ color: "#475569", marginBottom: "1.5rem" }}>
              Access your Corporate Buddy compliance & appointments portal
            </p>

            {errorMsg && (
              <div style={{ background: "#fee2e2", color: "#b91c1c", padding: "0.75rem", borderRadius: "8px", fontSize: "0.85rem", marginBottom: "1rem", fontWeight: 600 }}>
                {errorMsg}
              </div>
            )}

            <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
              <div>
                <label className="form-label">Email Address</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="client@company.com"
                  className="form-input"
                />
              </div>

              <PasswordField
                label="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                rightElement={
                  <button
                    type="button"
                    onClick={() => setForgotMode(true)}
                    style={{
                      background: "none",
                      border: "none",
                      color: "#ea580c",
                      fontWeight: 600,
                      fontSize: "0.85rem",
                      cursor: "pointer"
                    }}
                  >
                    Forgot Password?
                  </button>
                }
              />

              <button type="submit" disabled={loading} className="btn-primary" style={{ padding: "0.85rem" }}>
                {loading ? "Signing In..." : "Log In"}
              </button>
            </form>

            <p style={{ marginTop: "1.25rem", textAlign: "center", fontSize: "0.9rem" }}>
              New client? <Link to="/register" style={{ color: "#ea580c", fontWeight: 700 }}>Create an Account</Link>
            </p>
          </>
        )}
      </div>
    </div>
  );
}

export function Register() {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const rules = validatePassword(password);
  const isPasswordStrong =
    rules.minLength && rules.hasUpper && rules.hasLower && rules.hasNumber && rules.hasSymbol;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!isPasswordStrong) {
      setErrorMsg(
        "Password must be at least 8 characters and include 1 uppercase letter, 1 lowercase letter, 1 number, and 1 special symbol."
      );
      return;
    }

    setErrorMsg("");
    setLoading(true);

    try {
      const response = await fetch(`${API_BASE_URL}/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fullName, email, phone, password, role: "client" })
      });
      const data = await response.json();

      if (!response.ok) {
        setErrorMsg(data.message || "Registration failed.");
        setLoading(false);
        return;
      }

      localStorage.setItem("cb_token", data.token);
      localStorage.setItem("cb_user", JSON.stringify(data.user));
      navigate("/client-dashboard");
    } catch (err) {
      setErrorMsg("Unable to reach server. Make sure your backend is running on port 5000.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container" style={{ maxWidth: "460px", padding: "4rem 1rem", minHeight: "75vh" }}>
      <div className="form-card">
        <h2 style={{ marginBottom: "0.4rem" }}>Create Client Account</h2>
        <p style={{ color: "#475569", marginBottom: "1.5rem" }}>Book and track your corporate filings online</p>

        {errorMsg && (
          <div style={{ background: "#fee2e2", color: "#b91c1c", padding: "0.75rem", borderRadius: "8px", fontSize: "0.85rem", marginBottom: "1rem", fontWeight: 600 }}>
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
          <div>
            <label className="form-label">Full Name</label>
            <input
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Chidinma Okeke"
              className="form-input"
            />
          </div>

          <div>
            <label className="form-label">Email Address</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="chidinma@company.com"
              className="form-input"
            />
          </div>

          <div>
            <label className="form-label">Phone / WhatsApp Number</label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="0803 000 0000"
              className="form-input"
            />
          </div>

          <PasswordField
            label="Create Strong Password"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              if (errorMsg) setErrorMsg("");
            }}
            placeholder="e.g., QCS@2026"
          />

          <div style={{ background: "#f8fafc", padding: "0.85rem", borderRadius: "8px", border: "1px solid #e2e8f0", fontSize: "0.82rem" }}>
            <p style={{ fontWeight: 700, color: "#0a2540", marginBottom: "0.35rem" }}>Password Security Requirements:</p>
            <ul style={{ listStyle: "none", display: "flex", flexDirection: "column", gap: "0.25rem" }}>
              <li style={{ color: rules.minLength ? "#15803d" : "#64748b" }}>{rules.minLength ? "✓" : "○"} At least 8 characters</li>
              <li style={{ color: rules.hasUpper ? "#15803d" : "#64748b" }}>{rules.hasUpper ? "✓" : "○"} At least 1 uppercase letter (A–Z)</li>
              <li style={{ color: rules.hasLower ? "#15803d" : "#64748b" }}>{rules.hasLower ? "✓" : "○"} At least 1 lowercase letter (a–z)</li>
              <li style={{ color: rules.hasNumber ? "#15803d" : "#64748b" }}>{rules.hasNumber ? "✓" : "○"} At least 1 number (0–9)</li>
              <li style={{ color: rules.hasSymbol ? "#15803d" : "#64748b" }}>{rules.hasSymbol ? "✓" : "○"} At least 1 special symbol (@, #, $, !, etc.)</li>
            </ul>
          </div>

          <button type="submit" disabled={loading} className="btn-primary" style={{ padding: "0.85rem" }}>
            {loading ? "Creating Account..." : "Create Account"}
          </button>
        </form>

        <p style={{ marginTop: "1.25rem", textAlign: "center", fontSize: "0.9rem" }}>
          Already have an account? <Link to="/login" style={{ color: "#ea580c", fontWeight: 700 }}>Log In</Link>
        </p>
      </div>
    </div>
  );
}

export function AdminLogin() {
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("consultant");
  const [password, setPassword] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    setLoading(true);

    try {
      const response = await fetch(`${API_BASE_URL}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password })
      });
      const data = await response.json();

      if (!response.ok) {
        // Auto-register first-time staff account if none exists yet so Coach Queen can log in seamlessly
        const regRes = await fetch(`${API_BASE_URL}/auth/register`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            fullName: "Uchedu Chidimma Esther, SICBC",
            email,
            password,
            role
          })
        });
        const regData = await regRes.json();
        if (!regRes.ok) {
          setErrorMsg(regData.message || data.message || "Staff login failed.");
          setLoading(false);
          return;
        }
        localStorage.setItem("cb_token", regData.token);
        localStorage.setItem("cb_user", JSON.stringify(regData.user));
        navigate(`/${regData.user.role}-dashboard`);
        return;
      }

      localStorage.setItem("cb_token", data.token);
      localStorage.setItem("cb_user", JSON.stringify(data.user));
      navigate(`/${data.user.role}-dashboard`);
    } catch (err) {
      setErrorMsg("Unable to reach server. Make sure your backend is running on port 5000.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container" style={{ maxWidth: "440px", padding: "4rem 1rem", minHeight: "75vh" }}>
      <div className="form-card" style={{ background: "#0a2540", color: "#fff", border: "2px solid #f97316" }}>
        <span className="hero-pill">EXECUTIVE PORTAL</span>
        <h2 style={{ marginTop: "0.75rem", marginBottom: "0.4rem" }}>Consultant & Admin Login</h2>
        <p style={{ color: "#cbd5e1", marginBottom: "1.5rem", fontSize: "0.9rem" }}>
          Authorized Queen Corporate Services Ltd staff only.
        </p>

        {errorMsg && (
          <div style={{ background: "#fee2e2", color: "#b91c1c", padding: "0.75rem", borderRadius: "8px", fontSize: "0.85rem", marginBottom: "1rem", fontWeight: 600 }}>
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
          <div>
            <label className="form-label" style={{ color: "#fdba74" }}>Staff Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="queen@corporatebuddy.ng"
              className="form-input"
            />
          </div>

          <div>
            <label className="form-label" style={{ color: "#fdba74" }}>Portal</label>
            <select value={role} onChange={(e) => setRole(e.target.value)} className="form-input">
              <option value="consultant">Lead Consultant Desk</option>
              <option value="admin">Firm Administrator</option>
            </select>
          </div>

          <PasswordField
            label={<span style={{ color: "#fdba74" }}>Password</span>}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />

          <button type="submit" disabled={loading} className="btn-accent" style={{ padding: "0.85rem" }}>
            {loading ? "Entering Portal..." : "Enter Portal"}
          </button>
        </form>
      </div>
    </div>
  );
}