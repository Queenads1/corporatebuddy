import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();
  const savedUser = JSON.parse(localStorage.getItem("cb_user") || "null");

  const closeMenu = () => setMenuOpen(false);

  const handleLogout = () => {
    localStorage.removeItem("cb_user");
    closeMenu();
    navigate("/login");
  };

  return (
    <header className="navbar">
      <div className="container navbar-content">
        <div className="navbar-top">
          <Link to="/" className="brand" onClick={closeMenu}>
            Corporate<span className="brand-accent">Buddy</span>
          </Link>

          <button
            type="button"
            className="hamburger-btn"
            aria-label="Toggle menu"
            onClick={() => setMenuOpen((prev) => !prev)}
          >
            {menuOpen ? "✕" : "☰"}
          </button>
        </div>

        <nav className={`nav-links ${menuOpen ? "open" : ""}`}>
          <Link to="/" onClick={closeMenu}>Home</Link>
          <Link to="/about" onClick={closeMenu}>About</Link>
          <Link to="/services" onClick={closeMenu}>Services</Link>
          <Link to="/contact" onClick={closeMenu}>Contact Us</Link>
          <Link to="/support" onClick={closeMenu}>Support</Link>

          {savedUser ? (
            <>
              <Link to={`/${savedUser.role}-dashboard`} onClick={closeMenu}>
                {savedUser.role === "admin"
                  ? "Admin Portal"
                  : savedUser.role === "consultant"
                  ? "Consultant Desk"
                  : "My Portal"}
              </Link>
              <button onClick={handleLogout} className="btn-outline">
                Log Out ({savedUser.fullName.split(" ")[0]})
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn-outline" onClick={closeMenu}>
                Client Login
              </Link>
              <Link to="/register" className="btn-primary" onClick={closeMenu}>
                Get Started
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}