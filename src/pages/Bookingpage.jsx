import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { consultationCategories, consultants, availableSlots } from "../data/mockServices";

export default function BookingPage() {
  const [category, setCategory] = useState(consultationCategories[0]);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [businessType, setBusinessType] = useState("Limited Liability Company (LLC)");
  const [meetingFormat, setMeetingFormat] = useState("Online Video Meeting (Google Meet / Zoom)");
  const [selectedSlotId, setSelectedSlotId] = useState(availableSlots[0].id);
  const [notes, setNotes] = useState("");
  const navigate = useNavigate();

  const chosenConsultant = consultants[0];
  const chosenSlot = availableSlots.find((sl) => sl.id === Number(selectedSlotId));

  const handleConfirmBooking = (e) => {
    e.preventDefault();
    const bookingRef = `QCS-BK-${Math.floor(100000 + Math.random() * 900000)}`;

    const existingBookings = JSON.parse(localStorage.getItem("cb_bookings") || "[]");
    const newBooking = {
      id: Date.now(),
      reference: bookingRef,
      firm: "Queen Corporate Services Ltd (QCS)",
      consultantName: chosenConsultant.name,
      clientName: fullName,
      clientEmail: email,
      clientPhone: phone,
      businessName: businessName || "Not Yet Registered",
      businessType,
      category,
      meetingFormat,
      date: chosenSlot.date,
      time: chosenSlot.time,
      duration: chosenSlot.duration,
      fee: chosenSlot.fee,
      notes,
      status: "Confirmed"
    };

    localStorage.setItem("cb_bookings", JSON.stringify([newBooking, ...existingBookings]));
    alert(
      `Consultation Confirmed!\nBooking Reference: ${bookingRef}\nDate & Time: ${chosenSlot.date} at ${chosenSlot.time}\nFormat: ${meetingFormat}`
    );
    navigate("/client-dashboard");
  };

  return (
    <main className="container" style={{ maxWidth: "780px", padding: "3.5rem 1.25rem", minHeight: "75vh" }}>
      <div className="form-card">
        <span className="badge">BOOK A CONSULTATION • QCS</span>
        <h1 style={{ marginTop: "0.4rem", marginBottom: "0.5rem" }}>Schedule Advisory With Queen Corporate Services Ltd</h1>
        <p style={{ color: "#475569", marginBottom: "1.75rem" }}>
          Speak directly with our Lead Consultant (<strong>{chosenConsultant.name}</strong>) before selecting or purchasing a full regulatory filing.
        </p>

        <form onSubmit={handleConfirmBooking} style={{ display: "flex", flexDirection: "column", gap: "1.15rem" }}>
          <div>
            <label className="form-label">1. Consultation Category</label>
            <select value={category} onChange={(e) => setCategory(e.target.value)} className="form-input">
              {consultationCategories.map((cat) => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "1rem" }}>
            <div>
              <label className="form-label">Full Name *</label>
              <input type="text" required value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="Chidinma Okeke" className="form-input" />
            </div>
            <div>
              <label className="form-label">Email Address *</label>
              <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="chidinma@company.com" className="form-input" />
            </div>
            <div>
              <label className="form-label">Phone / WhatsApp Number *</label>
              <input type="tel" required value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+234 800 000 0000" className="form-input" />
            </div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "1rem" }}>
            <div>
              <label className="form-label">Business Name (if registered)</label>
              <input type="text" value={businessName} onChange={(e) => setBusinessName(e.target.value)} placeholder="Leave blank if new registration" className="form-input" />
            </div>
            <div>
              <label className="form-label">Business Type / Entity Structure</label>
              <select value={businessType} onChange={(e) => setBusinessType(e.target.value)} className="form-input">
                <option>Not Yet Registered (New Venture)</option>
                <option>Business Name (Enterprise)</option>
                <option>Limited Liability Company (LLC)</option>
                <option>Incorporated Trustees (NGO / Association)</option>
                <option>Foreign-Owned / Joint Venture Company</option>
              </select>
            </div>
          </div>

          <div>
            <label className="form-label">Preferred Meeting Format</label>
            <select value={meetingFormat} onChange={(e) => setMeetingFormat(e.target.value)} className="form-input">
              <option>Online Video Meeting (Google Meet / Zoom)</option>
              <option>WhatsApp Voice / Video Call</option>
              <option>Direct Phone Call</option>
              <option>Physical Office Meeting (Subject to prior arrangement)</option>
            </select>
          </div>

          <div>
            <label className="form-label">Select Available Date, Time & Session Duration</label>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "0.65rem" }}>
              {availableSlots.map((slot) => (
                <button
                  type="button"
                  key={slot.id}
                  onClick={() => setSelectedSlotId(slot.id)}
                  className={selectedSlotId === slot.id ? "slot-btn active" : "slot-btn"}
                >
                  <strong>{slot.date} • {slot.time}</strong>
                  <span style={{ fontSize: "0.82rem", color: "#315E9B" }}>{slot.duration}</span>
                  <span style={{ fontSize: "0.85rem", fontWeight: 700, color: "#10243A" }}>
                    {slot.fee === 0 ? "FREE Assessment" : `₦${slot.fee.toLocaleString()}`}
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="form-label">Short Description of Your Issue / Goal *</label>
            <textarea
              rows="3"
              required
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Briefly describe your registration, tax, SCUML, or trademark enquiry..."
              className="form-input"
            />
          </div>

          <div style={{ background: "#F7F9FC", padding: "1.1rem", borderRadius: "10px", border: "1px solid #cbd5e1" }}>
            <p style={{ fontSize: "0.9rem", color: "#202B3C" }}>
              <strong>Provider:</strong> Queen Corporate Services Ltd ({chosenConsultant.name})<br />
              <strong>Selected Slot:</strong> {chosenSlot?.date} at {chosenSlot?.time} ({chosenSlot?.duration})<br />
              <strong>Consultation Fee:</strong>{" "}
              <strong style={{ color: "#10243A" }}>
                {chosenSlot?.fee === 0 ? "Free Introductory Assessment" : `₦${chosenSlot?.fee.toLocaleString()}`}
              </strong>
            </p>
          </div>

          <button type="submit" className="btn-accent" style={{ padding: "0.95rem", fontSize: "1rem" }}>
            Confirm Booking & Generate Reference
          </button>
        </form>
      </div>
    </main>
  );
}