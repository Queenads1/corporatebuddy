import { useState } from "react";
import { useSearchParams, Link } from "react-router-dom";
import { API_BASE_URL } from "../api";

const defaultCategories = [
  { id: 1, title: "Free 15-Minute Discovery & Compliance Check", fee: 0 },
  { id: 2, title: "CAC Business Name / LLC / NGO Incorporation Strategy", fee: 15000 },
  { id: 3, title: "Post-Incorporation, Annual Returns & Status Audit", fee: 20000 },
  { id: 4, title: "FIRS / LIRS Tax Registration, TCC & TaxPro Max Advisory", fee: 25000 },
  { id: 5, title: "EFCC SCUML Certification & DNFBP Compliance Review", fee: 25000 },
  { id: 6, title: "Trademark & Intellectual Property Protection Session", fee: 20000 }
];

const availabilitySlots = [
  { date: "Monday, 8 Dec 2026", times: ["10:00 AM", "12:00 PM", "2:30 PM", "4:00 PM"] },
  { date: "Wednesday, 10 Dec 2026", times: ["10:00 AM", "1:00 PM", "3:00 PM"] },
  { date: "Friday, 12 Dec 2026", times: ["11:00 AM", "2:00 PM", "4:30 PM"] },
  { date: "Monday, 15 Dec 2026", times: ["10:00 AM", "12:30 PM", "3:00 PM"] }
];

export default function BookingPage() {
  const [searchParams] = useSearchParams();
  const initialService = searchParams.get("service") || defaultCategories[0].title;
  const savedUser = JSON.parse(localStorage.getItem("cb_user") || "null");
  const isStaff = savedUser?.role === "consultant" || savedUser?.role === "admin";

  const [category, setCategory] = useState(initialService);
  const [meetingFormat, setMeetingFormat] = useState("Google Meet (Video)");
  const [slotDate, setSlotDate] = useState(availabilitySlots[0].date);
  const [slotTime, setSlotTime] = useState(availabilitySlots[0].times[0]);
  const [fullName, setFullName] = useState(savedUser?.fullName || "");
  const [email, setEmail] = useState(savedUser?.email || "");
  const [phone, setPhone] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [businessType, setBusinessType] = useState("Limited Liability Company (LLC)");
  const [notes, setNotes] = useState("");
  const [bookingRef, setBookingRef] = useState("");
  const [loading, setLoading] = useState(false);

  const selectedSlotObj = availabilitySlots.find((s) => s.date === slotDate) || availabilitySlots[0];
  const selectedCatObj = defaultCategories.find((c) => c.title === category) || defaultCategories[0];

  const handleConfirmBooking = async (e) => {
    e.preventDefault();
    if (isStaff) return;
    setLoading(true);

    try {
      const response = await fetch(`${API_BASE_URL}/consultations`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          clientId: savedUser?.id || null,
          clientName: fullName,
          clientEmail: email,
          clientPhone: phone,
          businessName,
          businessType,
          category,
          meetingFormat,
          slotDate,
          slotTime,
          fee: selectedCatObj.fee,
          notes
        })
      });

      const data = await response.json();
      if (!response.ok) {
        alert(data.message || "Could not save booking.");
        setLoading(false);
        return;
      }

      setBookingRef(data.bookingReference);
    } catch (err) {
      alert("Server connection error. Ensure backend is running on port 5000.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main>
      <section className="hero" style={{ padding: "3.25rem 0" }}>
        <div className="container">
          <span className="hero-pill">APPOINTMENT SCHEDULING</span>
          <h1 style={{ marginTop: "0.85rem" }}>Book a Corporate Consultation</h1>
          <p>
            Select a consultation category, choose your preferred date & time slot with{" "}
            <strong>Uchedu Chidimma Esther, SICBC</strong>, and receive instant confirmation.
          </p>
        </div>
      </section>

      <section className="container" style={{ padding: "3.5rem 1.25rem", maxWidth: "820px" }}>
        {isStaff ? (
          <div className="form-card" style={{ textAlign: "center", borderTop: "5px solid #f97316" }}>
            <span className="badge">STAFF ACCOUNT DETECTED</span>
            <h2 style={{ marginTop: "0.75rem" }}>Staff Accounts Cannot Book Client Consultations</h2>
            <p style={{ color: "#475569", margin: "0.65rem auto 1.25rem", maxWidth: "540px" }}>
              You are currently signed in as <strong>{savedUser.fullName}</strong> ({savedUser.role.toUpperCase()}). To test booking as a client, log out or sign in with a Client account.
            </p>
            <Link to={`/${savedUser.role}-dashboard`} className="btn-primary">
              Return to My Staff Desk
            </Link>
          </div>
        ) : bookingRef ? (
          <div className="form-card" style={{ textAlign: "center", borderTop: "5px solid #16a34a" }}>
            <span className="badge">CONFIRMED & SAVED TO DATABASE</span>
            <h2 style={{ marginTop: "0.75rem" }}>Consultation Confirmed!</h2>
            <p style={{ color: "#475569", margin: "0.65rem auto 1.25rem", maxWidth: "560px" }}>
              Your appointment reference is <strong>{bookingRef}</strong>. We have saved your booking for{" "}
              <strong>{slotDate}</strong> at <strong>{slotTime}</strong> ({meetingFormat}).
            </p>
            <div style={{ display: "flex", justifyContent: "center", gap: "1rem", flexWrap: "wrap" }}>
              <Link to="/client-dashboard" className="btn-primary">
                Go to Client Portal
              </Link>
              <button className="btn-outline" onClick={() => setBookingRef("")}>
                Book Another Session
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleConfirmBooking} className="form-card" style={{ display: "flex", flexDirection: "column", gap: "1.2rem" }}>
            <h2>1. Consultation Topic & Format</h2>

            <div>
              <label className="form-label">Select Consultation Category *</label>
              <select value={category} onChange={(e) => setCategory(e.target.value)} className="form-input">
                {defaultCategories.map((cat) => (
                  <option key={cat.id} value={cat.title}>
                    {cat.title} ({cat.fee === 0 ? "Free Discovery" : `₦${cat.fee.toLocaleString()}`})
                  </option>
                ))}
              </select>
            </div>

            <div className="grid-2">
              <div>
                <label className="form-label">Consultation Format *</label>
                <select value={meetingFormat} onChange={(e) => setMeetingFormat(e.target.value)} className="form-input">
                  <option>Google Meet (Video)</option>
                  <option>Zoom Video Session</option>
                  <option>WhatsApp Voice / Video Call</option>
                  <option>Phone Consultation</option>
                  <option>In-Person Office Session</option>
                </select>
              </div>

              <div>
                <label className="form-label">Select Available Date *</label>
                <select
                  value={slotDate}
                  onChange={(e) => {
                    setSlotDate(e.target.value);
                    const found = availabilitySlots.find((s) => s.date === e.target.value);
                    if (found) setSlotTime(found.times[0]);
                  }}
                  className="form-input"
                >
                  {availabilitySlots.map((slot) => (
                    <option key={slot.date} value={slot.date}>{slot.date}</option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="form-label">Select Available Time Slot *</label>
              <div style={{ display: "flex", flexWrap: "wrap", gap: "0.6rem" }}>
                {selectedSlotObj.times.map((t) => (
                  <button
                    type="button"
                    key={t}
                    onClick={() => setSlotTime(t)}
                    className={slotTime === t ? "filter-btn active" : "filter-btn"}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>

            <h2 style={{ marginTop: "0.75rem" }}>2. Your Contact & Entity Details</h2>

            <div className="grid-2">
              <div>
                <label className="form-label">Your Full Name *</label>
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
                <label className="form-label">Email Address *</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="chidinma@company.com"
                  className="form-input"
                />
              </div>
            </div>

            <div className="grid-2">
              <div>
                <label className="form-label">Phone / WhatsApp Number *</label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="0803 000 0000"
                  className="form-input"
                />
              </div>

              <div>
                <label className="form-label">Business / Organisation Name (Optional)</label>
                <input
                  type="text"
                  value={businessName}
                  onChange={(e) => setBusinessName(e.target.value)}
                  placeholder="e.g., Cheta Global Ventures Ltd"
                  className="form-input"
                />
              </div>
            </div>

            <div>
              <label className="form-label">Entity Type</label>
              <select value={businessType} onChange={(e) => setBusinessType(e.target.value)} className="form-input">
                <option>Not Yet Registered (New Founder)</option>
                <option>Business Name (Enterprise)</option>
                <option>Limited Liability Company (LLC)</option>
                <option>NGO / Incorporated Trustees</option>
                <option>Cooperative / Association</option>
              </select>
            </div>

            <div>
              <label className="form-label">Brief Summary of What You Need Help With *</label>
              <textarea
                rows="4"
                required
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Tell us about your CAC registration, annual returns, SCUML, tax, or advisory goals..."
                className="form-input"
              />
            </div>

            <button type="submit" disabled={loading} className="btn-accent" style={{ padding: "0.9rem", fontSize: "1rem" }}>
              {loading
                ? "Confirming Appointment..."
                : `Confirm Consultation (${selectedCatObj.fee === 0 ? "Free" : `₦${selectedCatObj.fee.toLocaleString()}`})`}
            </button>
          </form>
        )}
      </section>
    </main>
  );
}