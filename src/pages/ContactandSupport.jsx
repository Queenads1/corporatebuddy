import { useState } from "react";
import { API_BASE_URL } from "../api";

export function ContactUs() {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(`${API_BASE_URL}/inquiries`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fullName, email, subject, message, inquiryType: "contact" })
      });
      if (res.ok) setSent(true);
    } catch (err) {
      alert("Server error. Ensure backend is running on port 5000.");
    }
  };

  return (
    <main>
      <section className="hero" style={{ padding: "3.25rem 0" }}>
        <div className="container">
          <span className="hero-pill">GET IN TOUCH</span>
          <h1 style={{ marginTop: "0.85rem" }}>Contact Queen Corporate Services Ltd</h1>
          <p>Reach our advisory team for corporate registrations, annual returns, tax, SCUML, or partnership inquiries.</p>
        </div>
      </section>

      <section className="container" style={{ padding: "3.5rem 1.25rem", maxWidth: "700px" }}>
        <div className="form-card">
          {sent ? (
            <div style={{ textAlign: "center", padding: "1.5rem 0" }}>
              <span className="badge badge-green">INQUIRY SAVED TO DATABASE</span>
              <h2 style={{ marginTop: "0.75rem" }}>Thank You for Reaching Out!</h2>
              <p style={{ color: "#475569", margin: "0.5rem 0 1.25rem" }}>
                Your message has been logged in our system and routed to <strong>Queen Corporate Services Ltd</strong>.
              </p>
              <button className="btn-primary" onClick={() => setSent(false)}>Send Another Message</button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
              <div>
                <label className="form-label">Full Name *</label>
                <input type="text" required value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="Your Name" className="form-input" />
              </div>
              <div>
                <label className="form-label">Email Address *</label>
                <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@company.com" className="form-input" />
              </div>
              <div>
                <label className="form-label">Subject *</label>
                <input type="text" required value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="e.g., CAC Company Registration Inquiry" className="form-input" />
              </div>
              <div>
                <label className="form-label">Message *</label>
                <textarea rows="4" required value={message} onChange={(e) => setMessage(e.target.value)} placeholder="How can our corporate team assist you?" className="form-input" />
              </div>
              <button type="submit" className="btn-primary" style={{ padding: "0.85rem" }}>Submit Inquiry</button>
            </form>
          )}
        </div>
      </section>
    </main>
  );
}

export function Support() {
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(`${API_BASE_URL}/inquiries`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, subject, message, inquiryType: "support" })
      });
      if (res.ok) setSubmitted(true);
    } catch (err) {
      alert("Server error. Ensure backend is running on port 5000.");
    }
  };

  return (
    <main>
      <section className="hero" style={{ padding: "3.25rem 0" }}>
        <div className="container">
          <span className="hero-pill">CLIENT HELP DESK</span>
          <h1 style={{ marginTop: "0.85rem" }}>Support & Compliance Assistance</h1>
          <p>Need help with an existing filing, document upload, portal access, or rescheduling an appointment?</p>
        </div>
      </section>

      <section className="container" style={{ padding: "3.5rem 1.25rem", maxWidth: "700px" }}>
        <div className="form-card">
          {submitted ? (
            <div style={{ textAlign: "center", padding: "1.5rem 0" }}>
              <span className="badge badge-green">TICKET LOGGED IN MYSQL</span>
              <h2 style={{ marginTop: "0.75rem" }}>Support Request Logged</h2>
              <p style={{ color: "#475569", margin: "0.5rem 0 1.25rem" }}>
                Our support desk has received your ticket and will respond via email shortly.
              </p>
              <button className="btn-primary" onClick={() => setSubmitted(false)}>Open Another Ticket</button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
              <div>
                <label className="form-label">Registered Email Address *</label>
                <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="client@company.com" className="form-input" />
              </div>
              <div>
                <label className="form-label">Issue Category *</label>
                <select value={subject} onChange={(e) => setSubject(e.target.value)} className="form-input">
                  <option value="Active CAC / SCUML / Tax Filing Question">Active CAC / SCUML / Tax Filing Question</option>
                  <option value="Reschedule or Cancel Consultation">Reschedule or Cancel Consultation</option>
                  <option value="Document Vault / Upload Assistance">Document Vault / Upload Assistance</option>
                  <option value="Billing & Receipt Inquiry">Billing & Receipt Inquiry</option>
                </select>
              </div>
              <div>
                <label className="form-label">Describe Your Request *</label>
                <textarea rows="4" required value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Include your booking or filing reference number if available..." className="form-input" />
              </div>
              <button type="submit" className="btn-accent" style={{ padding: "0.85rem" }}>Submit Support Ticket</button>
            </form>
          )}
        </div>
      </section>
    </main>
  );
}