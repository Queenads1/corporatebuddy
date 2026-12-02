import { useState } from "react";
import { Link } from "react-router-dom";

export function ContactUs() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [sent, setSent] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setSent(true);
    setName("");
    setEmail("");
    setSubject("");
    setMessage("");
  };

  return (
    <main className="container" style={{ maxWidth: "780px", padding: "4rem 1.25rem", minHeight: "75vh" }}>
      <div className="form-card">
        <span className="badge">GET IN TOUCH</span>
        <h1 style={{ marginTop: "0.4rem", marginBottom: "0.5rem" }}>Contact Queen Corporate Services Limited</h1>
        <p style={{ color: "#475569", marginBottom: "1.75rem" }}>
          Have corporate advisory inquiries, bulk registration requests, or partnership proposals? Send us a message directly.
        </p>

        {sent ? (
          <div style={{ background: "#eff6ff", border: "1px solid #bfdbfe", padding: "1.5rem", borderRadius: "12px", textAlign: "center" }}>
            <h3 style={{ color: "#0a2540", marginBottom: "0.4rem" }}>Message Received!</h3>
            <p style={{ color: "#475569", marginBottom: "1rem" }}>
              Thank you for contacting Queen Corporate Services Limited. Our team will respond shortly.
            </p>
            <button className="btn-primary" onClick={() => setSent(false)}>Send Another Message</button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
            <div>
              <label className="form-label">Full Name</label>
              <input type="text" required value={name} onChange={(e) => setName(e.target.value)} className="form-input" placeholder="Your full name" />
            </div>
            <div>
              <label className="form-label">Email Address</label>
              <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="form-input" placeholder="you@company.com" />
            </div>
            <div>
              <label className="form-label">Subject</label>
              <input type="text" required value={subject} onChange={(e) => setSubject(e.target.value)} className="form-input" placeholder="e.g., LLC Incorporation & SCUML Inquiry" />
            </div>
            <div>
              <label className="form-label">Message</label>
              <textarea rows="4" required value={message} onChange={(e) => setMessage(e.target.value)} className="form-input" placeholder="Write your message..." />
            </div>
            <button type="submit" className="btn-primary" style={{ padding: "0.85rem" }}>
              Send Message
            </button>
          </form>
        )}
      </div>
    </main>
  );
}

export function Support() {
  const [ticketIssue, setTicketIssue] = useState("");
  const [ticketEmail, setTicketEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleTicket = (e) => {
    e.preventDefault();
    setSubmitted(true);
    setTicketIssue("");
    setTicketEmail("");
  };

  return (
    <main className="container" style={{ maxWidth: "820px", padding: "4rem 1.25rem", minHeight: "75vh" }}>
      <div className="form-card" style={{ marginBottom: "2rem" }}>
        <span className="badge">CLIENT HELP DESK</span>
        <h1 style={{ marginTop: "0.4rem", marginBottom: "0.5rem" }}>Corporate Buddy Support Center</h1>
        <p style={{ color: "#475569", marginBottom: "1.5rem" }}>
          Need assistance with an active consultation booking, document upload, or compliance status?
        </p>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "1rem", marginBottom: "2rem" }}>
          <div style={{ background: "#f8fafc", padding: "1.15rem", borderRadius: "10px", border: "1px solid #e2e8f0" }}>
            <h4 style={{ color: "#0a2540", marginBottom: "0.3rem" }}>Reschedule a Session</h4>
            <p style={{ fontSize: "0.88rem", color: "#475569" }}>Log into your Client Portal to view or manage upcoming consultation times.</p>
          </div>
          <div style={{ background: "#f8fafc", padding: "1.15rem", borderRadius: "10px", border: "1px solid #e2e8f0" }}>
            <h4 style={{ color: "#0a2540", marginBottom: "0.3rem" }}>CAC & Tax Document Help</h4>
            <p style={{ fontSize: "0.88rem", color: "#475569" }}>Submit a support ticket below if you need help preparing required incorporation documents.</p>
          </div>
        </div>

        {submitted ? (
          <div style={{ background: "#fff7ed", border: "1px solid #fed7aa", padding: "1.25rem", borderRadius: "10px", textAlign: "center" }}>
            <h3 style={{ color: "#0a2540" }}>Support Ticket Created!</h3>
            <p style={{ color: "#475569", margin: "0.4rem 0 1rem" }}>Our support desk will follow up via email shortly.</p>
            <button className="btn-accent" onClick={() => setSubmitted(false)}>Open Another Ticket</button>
          </div>
        ) : (
          <form onSubmit={handleTicket} style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
            <div>
              <label className="form-label">Your Registered Email</label>
              <input type="email" required value={ticketEmail} onChange={(e) => setTicketEmail(e.target.value)} className="form-input" placeholder="client@company.com" />
            </div>
            <div>
              <label className="form-label">Describe Your Support Request</label>
              <textarea rows="3" required value={ticketIssue} onChange={(e) => setTicketIssue(e.target.value)} className="form-input" placeholder="How can our support team assist you?" />
            </div>
            <div style={{ display: "flex", gap: "1rem", flexWrap: "wrap" }}>
              <button type="submit" className="btn-accent">Submit Support Ticket</button>
              <Link to="/book" className="btn-outline">Book Live Consultation</Link>
            </div>
          </form>
        )}
      </div>
    </main>
  );
}