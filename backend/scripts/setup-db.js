require("dotenv").config();
const mysql = require("mysql2/promise");

async function setup() {
  const config = {
    host: process.env.DB_HOST || "localhost",
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || "root",
    password: process.env.DB_PASS || ""
  };
  const dbName = process.env.DB_NAME || "hospitaldb";
  const connection = await mysql.createConnection(config);
  try {
    await connection.query(`CREATE DATABASE IF NOT EXISTS \`${dbName.replace(/`/g, "")}\``);
    await connection.query(`USE \`${dbName.replace(/`/g, "")}\``);
    await connection.query(`
      CREATE TABLE IF NOT EXISTS doctors (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(120) NOT NULL,
        specialty VARCHAR(120) NOT NULL
      )
    `);
    await connection.query(`
      CREATE TABLE IF NOT EXISTS appointments (
        id INT AUTO_INCREMENT PRIMARY KEY,
        patient_name VARCHAR(120) NOT NULL,
        email VARCHAR(180) NOT NULL,
        phone VARCHAR(30) NOT NULL,
        doctor_id INT NOT NULL,
        appointment_date DATE NOT NULL,
        appointment_time TIME NOT NULL,
        reason VARCHAR(500) DEFAULT '',
        status ENUM('Booked','Cancelled') NOT NULL DEFAULT 'Booked',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        CONSTRAINT fk_appointments_doctor FOREIGN KEY (doctor_id) REFERENCES doctors(id),
        UNIQUE KEY unique_doctor_slot (doctor_id, appointment_date, appointment_time)
      )
    `);
    const [rows] = await connection.query("SELECT COUNT(*) AS total FROM doctors");
    if (rows[0].total === 0) {
      await connection.query(
        "INSERT INTO doctors (name, specialty) VALUES (?, ?), (?, ?), (?, ?)",
        ["Dr. Kumar", "General Medicine", "Dr. Priya", "Cardiology", "Dr. Arun", "Pediatrics"]
      );
    }
    console.log(`Database '${dbName}' is ready. Sample doctors are available.`);
  } finally {
    await connection.end();
  }
}

setup().catch((error) => {
  console.error("Database setup failed:", error.message);
  process.exit(1);
});
