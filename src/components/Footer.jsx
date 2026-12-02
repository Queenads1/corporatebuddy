import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-grid">
        <div>
          <Link to="/" className="brand footer-brand">
            Corporate<span className="brand-accent">Buddy</span>
          </Link>
          <p className="footer-desc">
            A flagship corporate compliance and consultation booking platform by{" "}
            <strong>Queen Corporate Services Ltd</strong>.
          </p>
        </div>

        <div>
          <h4>Services</h4>
          <ul className="footer-links">
            <li><Link to="/book">CAC Pre & Post-Incorporation</Link></li>
            <li><Link to="/book">FIRS / LIRS Tax Administration</Link></li>
            <li><Link to="/book">EFCC SCUML Certification</Link></li>
            <li><Link to="/book">Trademark Registration</Link></li>
          </ul>
        </div>

        <div>
          <h4>Portals</h4>
          <ul className="footer-links">
            <li><Link to="/login">Client Portal</Link></li>
            <li><Link to="/register">Create Client Account</Link></li>
            <li><Link to="/admin-login">Consultant & Admin Access</Link></li>
          </ul>
        </div>
      </div>

      <div className="footer-bottom">
        <div className="container">
          <p>&copy; {new Date().getFullYear()} Corporate Buddy — Queen Corporate Services Ltd. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}