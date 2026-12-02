import { Link } from "react-router-dom";
import { mockServices, consultants, subscriptionPlans } from "../data/mockServices";

export default function Home() {
  const featuredServices = mockServices.slice(0, 6);
  const leadConsultant = consultants[0];

  return (
    <main>
      {/* Blueprint Suggested Hero Headline */}
      <section className="hero">
        <div className="container">
          <span className="hero-pill">QUEEN CORPORATE SERVICES LTD (QCS)</span>
          <h1>Your Business. Our Expertise. Zero Unnecessary Stress.</h1>
          <p>
            Corporate Buddy connects Nigerian business owners with Queen Corporate Services Ltd to
            register, manage, and maintain business compliance remotely—all in one secure place.
          </p>
          <div style={{ display: "flex", justifyContent: "center", gap: "1rem", flexWrap: "wrap" }}>
            <Link to="/book" className="btn-accent">
              Book a Consultation
            </Link>
            <Link to="/services" className="btn-outline">
              Explore Lifecycle Services
            </Link>
          </div>
        </div>
      </section>

      {/* Credibility Metrics */}
      <section className="container" style={{ marginTop: "-2.25rem", position: "relative", zIndex: 10 }}>
        <div className="stats-grid">
          <div className="stat-card">
            <h2>2,000+</h2>
            <p>Businesses Registered</p>
          </div>
          <div className="stat-card">
            <h2>3+ Years</h2>
            <p>Lead Consultant Experience</p>
          </div>
          <div className="stat-card">
            <h2>50+</h2>
            <p>Companies Protected From Tax Defaults</p>
          </div>
        </div>
      </section>

      {/* How Corporate Buddy Solves Business Compliance (Section 2 & 12) */}
      <section className="container" style={{ paddingTop: "4rem" }}>
        <div style={{ textAlign: "center", maxWidth: "700px", margin: "0 auto 2.25rem" }}>
          <span className="badge">HOW IT WORKS</span>
          <h2 style={{ marginTop: "0.35rem" }}>One Central Place for Every Stage of Your Business</h2>
          <p style={{ color: "#475569", marginTop: "0.4rem" }}>
            No more scattered WhatsApp messages, missed statutory deadlines, or guesswork about which registrations apply to you.
          </p>
        </div>

        <div className="service-grid">
          <div className="form-card" style={{ borderTop: "4px solid #10243A" }}>
            <span className="badge">01 • DISCOVER & BOOK</span>
            <h3 style={{ marginBottom: "0.45rem" }}>Guided Consultation & Scope</h3>
            <p style={{ color: "#475569", fontSize: "0.92rem" }}>
              Unsure which filing applies to your sector? Book a consultation with QCS before paying for full registrations.
            </p>
          </div>

          <div className="form-card" style={{ borderTop: "4px solid #315E9B" }}>
            <span className="badge">02 • TRACK REQUESTS</span>
            <h3 style={{ marginBottom: "0.45rem" }}>Live Status Updates & Vault</h3>
            <p style={{ color: "#475569", fontSize: "0.92rem" }}>
              Track every CAC, Tax, SCUML, or Trademark application step-by-step and store verified certificates in your Secure Document Vault.
            </p>
          </div>

          <div className="form-card" style={{ borderTop: "4px solid #C8A96B" }}>
            <span className="badge">03 • STAY COMPLIANT</span>
            <h3 style={{ marginBottom: "0.45rem" }}>Traffic-Light Compliance Monitor</h3>
            <p style={{ color: "#475569", fontSize: "0.92rem" }}>
              Monitor entity-specific obligations with clear Green, Yellow, Red, and Unverified status indicators and deadline reminders.
            </p>
          </div>
        </div>
      </section>

      {/* All 6 Business Lifecycle Service Categories */}
      <section className="container" style={{ padding: "4rem 1.25rem 2rem" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "1rem", marginBottom: "2rem" }}>
          <div>
            <span className="badge">CORPORATE SERVICES MARKETPLACE</span>
            <h2 style={{ marginTop: "0.3rem" }}>Business Lifecycle Services</h2>
          </div>
          <Link to="/services" className="btn-outline">
            Filter Services & Eligibility →
          </Link>
        </div>

        <div className="service-grid">
          {featuredServices.map((service) => (
            <article key={service.id} className="service-card">
              <img src={service.image} alt={service.title} className="service-thumb" />
              <div className="service-body">
                <span className="badge">{service.category}</span>
                <h3>{service.title}</h3>
                <p className="service-meta">{service.duration} • QCS</p>
                <p className="service-desc">{service.description}</p>

                <div className="service-footer">
                  <span className="service-price">₦{service.price.toLocaleString()}</span>
                  <Link to={`/service/${service.id}`} className="btn-primary">
                    View Details
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Optional Compliance Monitoring Plans (Section 8) */}
      <section className="container" style={{ padding: "3.5rem 1.25rem" }}>
        <div style={{ textAlign: "center", maxWidth: "680px", margin: "0 auto 2.25rem" }}>
          <span className="badge">OPTIONAL MONITORING PLANS</span>
          <h2 style={{ marginTop: "0.35rem" }}>Ongoing Compliance Support</h2>
          <p style={{ color: "#475569", fontSize: "0.95rem", marginTop: "0.4rem" }}>
            Subscriptions are optional and provide ongoing reminders, document organisation, and periodic reviews. Government filing fees are separately quoted.
          </p>
        </div>

        <div className="service-grid">
          {subscriptionPlans.map((plan) => (
            <div key={plan.name} className="form-card" style={{ display: "flex", flexDirection: "column" }}>
              <span className="badge">{plan.name}</span>
              <h3 style={{ fontSize: "1.6rem", color: "#10243A", marginBottom: "0.35rem" }}>{plan.price}</h3>
              <p style={{ fontSize: "0.82rem", color: "#64748b", marginBottom: "1.15rem" }}>{plan.note}</p>
              <ul style={{ listStyle: "none", display: "flex", flexDirection: "column", gap: "0.6rem", marginBottom: "1.5rem", flex: 1 }}>
                {plan.features.map((feat) => (
                  <li key={feat} style={{ fontSize: "0.9rem", color: "#202B3C" }}>✓ {feat}</li>
                ))}
              </ul>
              <Link to="/register" className="btn-outline">
                Select {plan.name}
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* Lead Consultant Banner */}
      <section className="container" style={{ paddingBottom: "2rem" }}>
        <div
          className="form-card"
          style={{
            background: "#10243A",
            color: "#ffffff",
            border: "2px solid #C8A96B",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: "1.5rem"
          }}
        >
          <div style={{ maxWidth: "720px" }}>
            <span className="hero-pill">LEAD CONSULTANT • {leadConsultant.experience.toUpperCase()}</span>
            <h2 style={{ marginTop: "0.5rem", marginBottom: "0.4rem" }}>{leadConsultant.name}</h2>
            <p style={{ color: "#e2e8f0", fontSize: "0.95rem" }}>{leadConsultant.bio}</p>
          </div>
          <Link to="/book" className="btn-accent">
            Book Consultation →
          </Link>
        </div>
      </section>
    </main>
  );
}