import { Link } from "react-router-dom";

export default function About() {
  return (
    <main>
      <section className="hero" style={{ padding: "4rem 0" }}>
        <div className="container">
          <span className="hero-pill">ABOUT CORPORATE BUDDY</span>
          <h1 style={{ marginTop: "0.85rem" }}>Queen Corporate Services Limited</h1>
          <p>
            Dedicated to helping entrepreneurs, SMEs, and organizations across Nigeria formalize,
            protect, and scale their businesses without regulatory penalties.
          </p>
        </div>
      </section>

      <section className="container" style={{ padding: "4rem 1.25rem" }}>
        <div className="form-card" style={{ borderLeft: "5px solid #f97316", marginBottom: "2.5rem" }}>
          <span className="badge">LEAD CONSULTANT • 3+ YEARS EXPERIENCE</span>
          <h2 style={{ marginTop: "0.4rem", marginBottom: "0.35rem" }}>
            Uchedu Chidimma Esther, SICBC
          </h2>
          <p style={{ color: "#ea580c", fontWeight: 700, marginBottom: "1rem" }}>
            Founder & Lead Consultant — Queen Corporate Services Limited
          </p>
          <p style={{ color: "#334155", marginBottom: "1rem" }}>
            <strong>Uchedu Chidimma Esther, SICBC</strong> is an entrepreneur, certified business
            consultant, and corporate services professional with over three years of practical
            experience in business registration, post-incorporation compliance, tax administration,
            EFCC SCUML certification, and trademark protection.
          </p>
          <p style={{ color: "#334155", marginBottom: "1.25rem" }}>
            Through <strong>Queen Corporate Services Limited</strong>, she has facilitated the
            registration of more than <strong>2,000 businesses</strong> and supported over{" "}
            <strong>50 companies</strong> in avoiding regulatory and tax defaults.
          </p>
          <Link to="/book" className="btn-accent">
            Book a Consultation With Queen Corporate Services Ltd
          </Link>
        </div>
      </section>
    </main>
  );
}