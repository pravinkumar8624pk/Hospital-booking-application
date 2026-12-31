import { useEffect, useState } from "react";
import { Activity, CalendarDays, Clock3, HeartPulse, Stethoscope } from "lucide-react";

const API = `${import.meta.env.VITE_API_URL || ""}/api`;
const today = new Date();
const localDate = new Date(today.getTime() - today.getTimezoneOffset() * 60000).toISOString().slice(0, 10);

export default function App() {
  const [doctors, setDoctors] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [message, setMessage] = useState({ type: "", text: "" });
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    patient_name: "", email: "", phone: "", doctor_id: "",
    appointment_date: "", appointment_time: "", reason: ""
  });

  async function loadData() {
    const [doctorResponse, appointmentResponse] = await Promise.all([
      fetch(`${API}/doctors`), fetch(`${API}/appointments`)
    ]);
    if (!doctorResponse.ok || !appointmentResponse.ok) throw new Error("Unable to load data. Check the backend and database.");
    setDoctors(await doctorResponse.json());
    setAppointments(await appointmentResponse.json());
  }

  useEffect(() => {
    loadData().catch((error) => setMessage({ type: "error", text: error.message }));
  }, []);

  function update(event) {
    setForm({ ...form, [event.target.name]: event.target.value });
  }

  async function submit(event) {
    event.preventDefault();
    setLoading(true);
    setMessage({ type: "", text: "" });
    try {
      const response = await fetch(`${API}/appointments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form)
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || "Booking failed.");
      setMessage({ type: "success", text: `${result.message} Booking ID: ${result.appointmentId}` });
      setForm({ patient_name: "", email: "", phone: "", doctor_id: "", appointment_date: "", appointment_time: "", reason: "" });
      await loadData();
    } catch (error) {
      setMessage({ type: "error", text: error.message });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <a className="brand" href="#"><span className="brand-icon"><HeartPulse size={23} /></span><span>CarePoint</span></a>
        <nav><a href="#book">Book appointment</a><a href="#appointments">Appointments</a></nav>
        <span className="open-label"><span /> Online booking</span>
      </header>

      <main>
        <section className="hero">
          <div className="hero-copy">
            <div className="eyebrow"><Activity size={15} /> YOUR HEALTH, OUR PRIORITY</div>
            <h1>Care that fits<br /><em>your schedule.</em></h1>
            <p>Book a hospital appointment with the right specialist. Simple, convenient and designed around you.</p>
            <a className="hero-link" href="#book">Book your visit <span>→</span></a>
          </div>
          <div className="hero-art">
            <div className="art-circle circle-one" /><div className="art-circle circle-two" />
            <div className="doctor-card">
              <div className="doctor-avatar"><Stethoscope size={52} /></div>
              <div className="doctor-caption"><strong>Care from specialists</strong><span>Appointments made simple</span></div>
              <div className="mini-check">✓</div>
            </div>
            <div className="floating-note"><CalendarDays size={19} /><span><b>Easy booking</b><small>Choose a time that works</small></span></div>
          </div>
        </section>

        <section className="stats">
          <div><strong>{doctors.length.toString().padStart(2, "0")}</strong><span>Specialists</span></div>
          <div><strong>24/7</strong><span>Online requests</span></div>
          <div><strong>100%</strong><span>Patient focused</span></div>
        </section>

        <section className="content-grid" id="book">
          <div className="section-intro">
            <div className="eyebrow">GET STARTED</div>
            <h2>Book an <em>appointment</em></h2>
            <p>Fill in your details and select your preferred doctor and time.</p>
            <div className="help-card"><div className="help-icon"><Clock3 /></div><div><b>Quick and easy</b><span>Your booking will appear in the appointments list after it is saved.</span></div></div>
          </div>
          <form className="booking-card" onSubmit={submit}>
            <div className="form-heading"><div><span className="eyebrow">PATIENT DETAILS</span><h3>Appointment request</h3></div><span className="step-tag">01 / 01</span></div>
            {message.text && <div className={`notice ${message.type}`}>{message.text}</div>}
            <div className="fields">
              <label>Full name *<input name="patient_name" value={form.patient_name} onChange={update} placeholder="Enter your full name" required maxLength="120" /></label>
              <label>Email address *<input type="email" name="email" value={form.email} onChange={update} placeholder="you@example.com" required maxLength="180" /></label>
              <label>Phone number *<input name="phone" value={form.phone} onChange={update} placeholder="Your contact number" required maxLength="30" /></label>
              <label>Choose doctor *<select name="doctor_id" value={form.doctor_id} onChange={update} required><option value="">Select a specialist</option>{doctors.map(d => <option key={d.id} value={d.id}>{d.name} — {d.specialty}</option>)}</select></label>
              <label>Preferred date *<input type="date" name="appointment_date" min={localDate} value={form.appointment_date} onChange={update} required /></label>
              <label>Preferred time *<input type="time" name="appointment_time" value={form.appointment_time} onChange={update} required /></label>
              <label className="full">Reason for visit<textarea name="reason" value={form.reason} onChange={update} placeholder="Briefly describe the reason for your visit (optional)" rows="3" maxLength="500" /></label>
            </div>
            <button className="submit-button" disabled={loading}>{loading ? "Booking..." : "Confirm appointment"} <span>→</span></button>
            <p className="form-foot">Fields marked * are required. This is a demonstration application.</p>
          </form>
        </section>

        <section className="appointments-section" id="appointments">
          <div className="list-heading"><div><div className="eyebrow">RECENT BOOKINGS</div><h2>Appointment <em>overview</em></h2></div><span className="count-pill">{appointments.length} records</span></div>
          {appointments.length === 0 ? <div className="empty-state"><CalendarDays size={28} /><b>No appointments yet</b><span>Your confirmed bookings will appear here.</span></div> :
            <div className="table-wrap"><table><thead><tr><th>Patient</th><th>Doctor</th><th>Date</th><th>Time</th><th>Status</th></tr></thead><tbody>
              {appointments.map(a => <tr key={a.id}><td><b>{a.patient_name}</b><small>{a.email}</small></td><td>{a.doctor_name}<small>{a.specialty}</small></td><td>{String(a.appointment_date).slice(0, 10)}</td><td>{a.appointment_time}</td><td><span className="status">{a.status}</span></td></tr>)}
            </tbody></table></div>}
        </section>
      </main>
      <footer><a className="brand" href="#"><span className="brand-icon"><HeartPulse size={20} /></span>CarePoint</a><span>Hospital Appointment Booking · Demo project</span></footer>
    </div>
  );
}
