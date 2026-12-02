import { useState } from "react";
import { Link } from "react-router-dom";
import { mockServices } from "../data/mockServices";

export default function Services() {
  const [selectedCategory, setSelectedCategory] = useState("All");
  const categories = ["All", ...new Set(mockServices.map((s) => s.category))];

  const filteredServices =
    selectedCategory === "All"
      ? mockServices
      : mockServices.filter((s) => s.category === selectedCategory);

  return (
    <main>
      <section className="hero" style={{ padding: "3.75rem 0" }}>
        <div className="container">
          <span className="hero-pill">QUEEN CORPORATE SERVICES LIMITED</span>
          <h1 style={{ marginTop: "0.85rem" }}>Our Corporate & Regulatory Services</h1>
          <p>
            Select any corporate compliance, registration, tax, SCUML, or trademark service below to
            book a consultation with our team.
          </p>
        </div>
      </section>

      <section className="container" style={{ padding: "3.5rem 1.25rem 4rem" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "1rem", marginBottom: "2rem" }}>
          <h2>Showing {filteredServices.length} Services</h2>

          <div className="category-filters">
            {categories.map((cat) => (
              <button
                key={cat}
                className={selectedCategory === cat ? "filter-btn active" : "filter-btn"}
                onClick={() => setSelectedCategory(cat)}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="service-grid">
          {filteredServices.map((service) => (
            <article key={service.id} className="service-card">
              <img src={service.image} alt={service.title} className="service-thumb" />
              <div className="service-body">
                <span className="badge">{service.category}</span>
                <h3>{service.title}</h3>
                <p className="service-meta">{service.duration} • {service.firm}</p>
                <p className="service-desc">{service.description}</p>

                <div className="service-footer">
                  <span className="service-price">₦{service.price.toLocaleString()}</span>
                  <Link to={`/book?service=${service.id}`} className="btn-primary">
                    Book Slot
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}