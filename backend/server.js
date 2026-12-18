require("dotenv").config();
const express = require("express");
const cors = require("cors");
const pool = require("./db");

const app = express();
app.use(cors({ origin: process.env.FRONTEND_ORIGIN || "http://localhost:5173" }));
app.use(express.json());

app.get("/api/health", async (_req, res) => {
  try {
    await pool.query("SELECT 1");
    res.json({ status: "ok", message: "API and database connection are working." });
  } catch (error) {
    res.status(500).json({ status: "error", message: "Database connection failed." });
  }
});

app.get("/api/doctors", async (_req, res) => {
  try {
    const [doctors] = await pool.query("SELECT id, name, specialty FROM doctors ORDER BY name");
    res.json(doctors);
  } catch (error) {
    res.status(500).json({ message: "Could not load doctors." });
  }
});

app.get("/api/appointments", async (_req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT a.id, a.patient_name, a.email, a.phone, a.appointment_date,
             TIME_FORMAT(a.appointment_time, '%H:%i') AS appointment_time,
             a.reason, a.status, d.name AS doctor_name, d.specialty
      FROM appointments a JOIN doctors d ON d.id = a.doctor_id
      ORDER BY a.appointment_date DESC, a.appointment_time DESC
      LIMIT 100
    `);
    res.json(rows);
  } catch (error) {
    res.status(500).json({ message: "Could not load appointments." });
  }
});

app.post("/api/appointments", async (req, res) => {
  const { patient_name, email, phone, doctor_id, appointment_date, appointment_time, reason = "" } = req.body;
  if (!patient_name || !email || !phone || !doctor_id || !appointment_date || !appointment_time) {
    return res.status(400).json({ message: "Please complete all required fields." });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ message: "Please enter a valid email address." });
  }
  if (new Date(`${appointment_date}T${appointment_time}:00`) < new Date()) {
    return res.status(400).json({ message: "Please choose a future appointment date and time." });
  }

  try {
    const [result] = await pool.execute(
      `INSERT INTO appointments
       (patient_name, email, phone, doctor_id, appointment_date, appointment_time, reason)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [patient_name.trim(), email.trim(), phone.trim(), Number(doctor_id), appointment_date, appointment_time, reason.trim()]
    );
    res.status(201).json({ message: "Appointment booked successfully.", appointmentId: result.insertId });
  } catch (error) {
    if (error.code === "ER_DUP_ENTRY") {
      return res.status(409).json({ message: "This doctor already has an appointment at that time. Please choose another slot." });
    }
    if (error.code === "ER_NO_REFERENCED_ROW_2") {
      return res.status(400).json({ message: "Please select a valid doctor." });
    }
    console.error(error.message);
    res.status(500).json({ message: "Could not book the appointment. Please try again." });
  }
});

const port = Number(process.env.PORT || 5000);
app.listen(port, () => console.log(`Hospital Booking API running at http://localhost:${port}`));
