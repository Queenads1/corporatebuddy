import { useState, useEffect } from "react";
import { useSearchParams, Link } from "react-router-dom";
import { API_BASE_URL } from "../api";

// Verified Service Providers / Advisors (Project 3: Provider Profiles)
const advisorProfiles = [
  {
    id: "adv-1",
    name: "Uchedu Chidimma Esther, SICBC",
    title: "Principal Corporate & CAC Compliance Consultant",
    specialty: "CAC Incorporation, Annual Returns, SCUML & Corporate Governance",
    experience: "8+ Years Advisory Experience"
  },
  {
    id: "adv-2",
    name: "Barr. Chukwuma Nwosu, LL.M",
    title: "Senior Tax, IP & Regulatory Compliance Advisor",
    specialty: "FIRS/LIRS Tax Advisory, TCC, Trademark & NGO Trustees",
    experience: "6+ Years Corporate Legal Practice"
  }
];

const defaultCategories = [
  { id: 1, title: "Free 15-Minute Discovery & Compliance Check", duration: "15 mins", fee: 0 },
  { id: 2, title: "CAC Business Name / LLC / NGO Incorporation Strategy", duration: "45 mins", fee: 15000 },
  { id: 3, title: "Post-Incorporation, Annual Returns & Status Audit", duration: "45 mins", fee: 20000 },
  { id: 4, title: "FIRS / LIRS Tax Registration, TCC & TaxPro Max Advisory", duration: "60 mins", fee: 25000 },
  { id: 5, title: "EFCC SCUML Certification & DNFBP Compliance Review", duration: "60 mins", fee: 25000 },
  { id: 6, title: "Trademark & Intellectual Property Protection Session", duration: "45 mins", fee: 20000 }
];

const standardTimeWindows = ["10:00 AM", "12:00 PM", "2:00 PM", "4:00 PM"];

const upcomingDates = [
  "Wednesday, 16 Dec 2026",
  "Friday, 18 Dec 2026",
  "Monday, 21 Dec 2026",
  "Wednesday, 23 Dec 2026",
  "Monday, 28 Dec 2026"
];

export default function BookingPage() {
  const [searchParams] = useSearchParams();
  const initialService = searchParams.get("service") || defaultCategories[0].title;
  const savedUser = JSON.parse(localStorage.getItem("cb_user") || "null");
  const isStaff = savedUser?.role === "consultant" || savedUser?.role === "admin";

  const [advisorName, setAdvisorName] = useState(advisorProfiles[0].name);
  const [category, setCategory] = useState(initialService);
  const [meetingFormat, setMeetingFormat] = useState("Google Meet (Video)");
  const [slotDate, setSlotDate] = useState(upcomingDates[0]);
  const [slotTime, setSlotTime] = useState(standardTimeWindows[0]);
  const [fullName, setFullName] = useState(savedUser?.fullName || "");
  const [email, setEmail] = useState(savedUser?.email || "");
  const [phone, setPhone] = useState(savedUser?.phone || "");
  const [businessName, setBusinessName] = useState("");
  const [businessType, setBusinessType] = useState("Limited Liability Company (LLC)");
  const [notes, setNotes] = useState("");
  const [bookingRef, setBookingRef] = useState("");
  const [errorBanner, setErrorBanner] = useState("");
  const [loading, setLoading] = useState(false);

  // Live booked & provider-blocked slots from Aiven MySQL
  const [bookedSlots, setBookedSlots] = useState([]);
  const [blockedSlots, setBlockedSlots] = useState([]);

  const fetchAvailability = async (dateToCheck) => {
    try {
      const res = await fetch(`${API_BASE_URL}/availability?date=${encodeURIComponent(dateToCheck)}`);
      if (res.ok) {
        const data = await res.json();
        setBookedSlots(data.bookedSlots || []);
        setBlockedSlots(data.blockedSlots || []);
      }
    } catch {
      // Non-blocking fallback
    }
  };

  useEffect(() => {
    fetchAvailability(slotDate);
  }, [slotDate]);

  // Check whether a given time window on slotDate is already booked or blocked by provider
  const getSlotStatus = (timeLabel) => {
    const isBooked = bookedSlots.some(
      (b) => b.slot_date === slotDate && b.slot_time === timeLabel
    );
    if (isBooked) return { unavailable: true, label: "Booked" };

    const blockedItem = blockedSlots.find(
      (bl) =>
        bl.slot_date === slotDate &&
        (bl.slot_time === timeLabel || bl.slot_time === "Full Day") &&
        (bl.advisor_name === "All Advisors" || bl.advisor_name === advisorName)
    );
    if (blockedItem) return { unavailable: true, label: "Unavailable" };

    return { unavailable: false, label: "Open" };
  };

  // Automatically shift selected slotTime to the first open slot when date/advisor changes
  useEffect(() => {
    if (getSlotStatus(slotTime).unavailable) {
      const firstOpen = standardTimeWindows.find((t) => !getSlotStatus(t).unavailable);
      if (firstOpen) setSlotTime(firstOpen);
    }
  }, [bookedSlots, blockedSlots, advisorName]);

  const selectedCatObj = defaultCategories.find((c) => c.title === category) || defaultCategories[0];
  const selectedAdvisorObj = advisorProfiles.find((a) => a.name === advisorName) || advisorProfiles[0];

  const handleConfirmBooking = async (e) => {
    e.preventDefault();
    if (isStaff) return;
    setErrorBanner("");

    if (getSlotStatus(slotTime).unavailable) {
      setErrorBanner(`The ${slotTime} slot on ${slotDate} is unavailable. Please select an open window.`);
      return;
    }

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
          advisorName,
          meetingFormat,
          slotDate,
          slotTime,
          fee: selectedCatObj.fee,
          notes
        })
      });

      const data = await response.json();
      if (!response.ok) {
        setErrorBanner(data.message || "Could not save booking. Please choose another slot.");
        await fetchAvailability(slotDate);
        setLoading(false);
        return;
      }

      setBookingRef(data.bookingReference);
      await fetchAvailability(slotDate);
    } catch {
      setErrorBanner("Server connection error. Please check your connection and try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main>
      <section className="hero" style={{ padding: "3.25rem 0" }}>
        <div className="container">
          <span className="hero-pill">APPOINTMENT SCHEDULING & REAL-TIME AVAILABILITY</span>
          <h1 style={{ marginTop: "0.85rem" }}>Book a Corporate Consultation</h1>
          <p>
            Select your verified advisor, choose a service package & transparent fee, and reserve an open time window with instant conflict-free confirmation.
          </p>
        </div>
      </section>

      <section className="container" style={{ padding: "3.5rem 1.25rem", maxWidth: "860px" }}>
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
            <p style={{ color: "#475569", margin: "0.65rem auto 1.25rem", maxWidth: "580px" }}>
              Your appointment reference is <strong>{bookingRef}</strong> with <strong>{advisorName}</strong> for{" "}
              <strong>{slotDate}</strong> at <strong>{slotTime}</strong> ({meetingFormat}).
            </p>
            <div style={{ display: "flex", justifyContent: "center", gap: "1rem", flexWrap: "wrap" }}>
              <Link to="/client-dashboard" className="btn-primary">
                View in Client Portal
              </Link>
              <button
                type="button"
                className="btn-outline"
                onClick={() => {
                  setBookingRef("");
                  fetchAvailability(slotDate);
                }}
              >
                Book Another Session
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleConfirmBooking} className="form-card" style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
            {errorBanner && (
              <div
                style={{
                  background: "#fef2f2",
                  color: "#b91c1c",
                  border: "1px solid #fca5a5",
                  padding: "0.85rem 1rem",
                  borderRadius: "10px",
                  fontWeight: 600,
                  fontSize: "0.9rem"
                }}
              >
                ⚠️ {errorBanner}
              </div>
            )}

            <h2>1. Select Verified Service Provider (Advisor)</h2>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: "0.9rem" }}>
              {advisorProfiles.map((adv) => {
                const selected = advisorName === adv.name;
                return (
                  <div
                    key={adv.id}
                    onClick={() => setAdvisorName(adv.name)}
                    style={{
                      padding: "1rem",
                      borderRadius: "12px",
                      border: selected ? "2px solid #0a2540" : "1px solid #cbd5e1",
                      background: selected ? "#f8fafc" : "#ffffff",
                      cursor: "pointer"
                    }}
                  >
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <span className="badge">{selected ? "SELECTED ADVISOR" : "AVAILABLE PROVIDER"}</span>
                      <span style={{ fontSize: "0.75rem", color: "#64748b", fontWeight: 600 }}>{adv.experience}</span>
                    </div>
                    <h4 style={{ marginTop: "0.45rem", color: "#0a2540" }}>{adv.name}</h4>
                    <div style={{ fontSize: "0.82rem", fontWeight: 600, color: "#ea580c", marginTop: "0.15rem" }}>{adv.title}</div>
                    <p style={{ fontSize: "0.8rem", color: "#475569", marginTop: "0.35rem" }}>{adv.specialty}</p>
                  </div>
                );
              })}
            </div>

            <h2 style={{ marginTop: "0.5rem" }}>2. Service Package, Pricing & Availability Slot</h2>

            <div>
              <label className="form-label">Select Consultation Service & Transparent Fee *</label>
              <select value={category} onChange={(e) => setCategory(e.target.value)} className="form-input">
                {defaultCategories.map((cat) => (
                  <option key={cat.id} value={cat.title}>
                    {cat.title} — {cat.duration} ({cat.fee === 0 ? "Free Discovery" : `₦${cat.fee.toLocaleString()}`})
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
                <label className="form-label">Select Consultation Date *</label>
                <select
                  value={slotDate}
                  onChange={(e) => setSlotDate(e.target.value)}
                  className="form-input"
                >
                  {upcomingDates.map((d) => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="form-label">
                Select Available Time Slot for {selectedAdvisorObj.name.split(",")[0]} *
              </label>
              <div style={{ display: "flex", flexWrap: "wrap", gap: "0.65rem" }}>
                {standardTimeWindows.map((t) => {
                  const status = getSlotStatus(t);
                  const active = slotTime === t && !status.unavailable;
                  return (
                    <button
                      type="button"
                      key={t}
                      disabled={status.unavailable}
                      onClick={() => setSlotTime(t)}
                      className={active ? "filter-btn active" : "filter-btn"}
                      style={
                        status.unavailable
                          ? {
                              opacity: 0.55,
                              cursor: "not-allowed",
                              textDecoration: "line-through",
                              background: "#fee2e2",
                              color: "#991b1b",
                              borderColor: "#fca5a5"
                            }
                          : undefined
                      }
                    >
                      {t} {status.unavailable ? `(${status.label})` : ""}
                    </button>
                  );
                })}
              </div>
              <p style={{ fontSize: "0.78rem", color: "#64748b", marginTop: "0.4rem" }}>
                Booked or provider-blocked time windows are automatically locked to prevent double-booking conflicts.
              </p>
            </div>

            <h2 style={{ marginTop: "0.5rem" }}>3. Your Contact & Entity Details</h2>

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
                : `Confirm Appointment (${selectedCatObj.fee === 0 ? "Free" : `₦${selectedCatObj.fee.toLocaleString()}`})`}
            </button>
          </form>
        )}
      </section>
    </main>
  );
}