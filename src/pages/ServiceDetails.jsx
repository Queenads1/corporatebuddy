import { useParams, Link } from "react-router-dom";
import { mockServices } from "../data/mockServices";

export default function ServiceDetails() {
  const { id } = useParams();
  const service = mockServices.find((s) => s.id === Number(id));

  if (!service) {
    return (
      <div className="container" style={{ padding: "4rem 1.25rem", textAlign: "center" }}>
        <h2>Service Not Found</h2>
        <Link to="/services" className="btn-primary" style={{ marginTop: "1rem" }}>
          Back to Services
        </Link>
      </div>
    );
  }

  return (
    <main className="container" style={{ maxWidth: "900px", padding: "3.5rem 1.25rem", minHeight: "75vh" }}>
      <Link to="/services" style={{ color: "#315E9B", fontWeight: 600, textDecoration: "none" }}>
        ← Back to All Corporate Services
      </Link>

      <div className="form-card" style={{ marginTop: "1.25rem" }}>
        <img
          src={service.image}
          alt={service.title}
          style={{ width: "100%", height: "260px", objectFit: "cover", borderRadius: "12px", marginBottom: "1.5rem" }}
        />

        <span className="badge">{service.category}</span>
        <h1 style={{ fontSize: "2rem", marginBottom: "0.5rem" }}>{service.title}</h1>
        <p style={{ color: "#64748b", marginBottom: "1.25rem" }}>
          Provided by <strong>{service.firm}</strong> • {service.duration}
        </p>

        <p style={{ color: "#202B3C", fontSize: "1.02rem", marginBottom: "1.5rem" }}>
          {service.description}
        </p>

        {/* Eligibility / Applicability Notice (Blueprint Section 3.4) */}
        <div style={{ background: "#fcf9f2", borderLeft: "4px solid #C8A96B", padding: "1rem 1.25rem", borderRadius: "0 10px 10px 0", marginBottom: "1.75rem" }}>
          <strong style={{ color: "#10243A", display: "block", marginBottom: "0.25rem" }}>
            Applicability & Scope Notice
          </strong>
          <p style={{ fontSize: "0.92rem", color: "#475569" }}>{service.applicabilityNote}</p>
        </div>

        <h3 style={{ marginBottom: "0.85rem" }}>What Is Included in This Service</h3>
        <ul style={{ listStyle: "none", display: "flex", flexDirection: "column", gap: "0.65rem", marginBottom: "2rem" }}>
          {service.deliverables.map((item) => (
            <li key={item} style={{ background: "#F7F9FC", padding: "0.75rem 1rem", borderRadius: "8px", border: "1px solid #e2e8f0" }}>
              ✓ {item}
            </li>
          ))}
        </ul>

        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "1rem", paddingTop: "1.25rem", borderTop: "1px solid #e2e8f0" }}>
          <div>
            <span style={{ fontSize: "0.85rem", color: "#64748b", display: "block" }}>Starting Advisory / Service Fee</span>
            <strong style={{ fontSize: "1.5rem", color: "#10243A" }}>₦{service.price.toLocaleString()}</strong>
          </div>

          <div style={{ display: "flex", gap: "0.85rem", flexWrap: "wrap" }}>
            <Link to={`/book?service=${service.id}`} className="btn-accent">
              Book Consultation First
            </Link>
            <Link to="/register" className="btn-primary">
              Submit Service Request
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}