# CarePoint — Hospital Appointment Booking

A beginner-friendly full-stack demo built with React, Node.js, Express and MySQL. It is designed to be tested locally first and later extended for GitHub, Docker and AWS.

## Features
- Responsive appointment booking form
- Sample doctors inserted by the database setup script
- Appointment list
- Required-field and email validation
- Prevents booking the same doctor/time slot twice
- API health endpoint

## Requirements
- Node.js 20 or later
- MySQL Server running locally
- VS Code (recommended)

## 1. Open the project
Extract the ZIP file. In VS Code choose **File → Open Folder** and select `hospital-appointment-booking`.

## 2. Configure local MySQL
Make sure MySQL Server is running. Create `backend/.env` by copying `backend/.env.example`.

For a typical local XAMPP MySQL setup:
```env
PORT=5000
DB_HOST=localhost
DB_PORT=3306
DB_NAME=hospitaldb
DB_USER=root
DB_PASS=
```
If your MySQL root account has a password, put it in `DB_PASS`. Do not share or commit this file.

## 3. Install packages
Open **Terminal → New Terminal** in the project root and run:
```bash
npm install
npm install --prefix backend
npm install --prefix frontend
```

## 4. Create database tables and sample doctors
```bash
npm run setup-db
```
Expected success message:
`Database 'hospitaldb' is ready. Sample doctors are available.`

## 5. Start the application
```bash
npm run dev
```
Open the frontend at **http://localhost:5173**.
The backend API runs at **http://localhost:5000**.

To check the backend and database connection, open:
**http://localhost:5000/api/health**
Expected response:
```json
{"status":"ok","message":"API and database connection are working."}
```

## 6. Test booking
1. Choose a doctor.
2. Enter patient name, email and phone.
3. Choose a future date and time.
4. Submit the form.
5. Confirm the success message and that the booking appears in Appointment Overview.
6. Try booking the same doctor at the same date/time again; the API should reject the duplicate slot.

## Troubleshooting
- `ECONNREFUSED 127.0.0.1:3306`: MySQL is not running or the port is different.
- `Access denied for user`: check `DB_USER` and `DB_PASS` in `backend/.env`.
- `Unknown database`: run `npm run setup-db` after confirming MySQL is running.
- Port already in use: close the other process using port 5000 or 5173.

## Important
This is a learning/demo project, not a production-ready medical system. It does not include authentication, authorization, patient data encryption, appointment cancellation, or production privacy/security controls. Use fictional test data only. Never upload `.env` or real patient information to GitHub.
