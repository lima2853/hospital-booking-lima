# Teranga Hospital — Web-Based Medical Appointment & Management System

A full-stack outpatient medical appointment scheduling, verification, and hospital administration platform built with **React + TypeScript + Vite + Tailwind CSS v4** and **Node.js + Express.js + MongoDB (Mongoose)**.

---

## 1. Project Overview & Problem Statement

Outpatient hospital clinics often rely on manual phone queues, spreadsheets, or disconnected booking forms, leading to double-booked physician slots, unverified walk-ins, missed appointments, and delayed status communication.

**Teranga Hospital** solves these operational bottlenecks through a unified, role-based web portal that coordinates:
- Real-time slot computation derived directly from physician working schedules, break windows, and daily limits
- Unique, human-readable booking references (`MED-YYYY-XXXXXX`) for check-in verification and audit tracking
- Strict 6-state appointment lifecycle governance (`Pending`, `Approved`, `Rejected`, `Cancelled`, `Completed`, `No-show`)
- Database-level double-booking prevention and role-based access control across **Patients**, **Doctors**, and **Clinic Managers**

---

## 2. Core Objectives & Features

### Patient Portal
- Register, sign in (with role portal toggle), and update demographic profile details
- Search and filter specialists by name, medical specialty, and booking availability
- Inspect physician clinic schedules and live available consultation slots by date
- Submit appointment requests and receive a unique `MED-YYYY-XXXXXX` booking reference
- View appointment history, inspect status audit logs, and cancel eligible bookings (12-hour policy on approved slots)
- Track appointment alerts in the Notifications center

### Physician (Doctor) Portal
- View today’s clinic schedule and pending patient requests on an operational dashboard
- Approve, reject (with optional note), complete, cancel, or record no-show outcomes
- Manage weekly clinic consultation hours, break periods, slot durations, and daily appointment caps
- Verify arriving patients by `MED-YYYY-XXXXXX` booking reference

### Clinic Manager / Administration Portal
- Monitor clinic-wide appointment volume, status distributions, and physician workload metrics
- Add physicians, edit clinical profiles, pause/resume bookings, and activate/deactivate accounts
- Configure weekly schedules for any clinic physician
- Filter and moderate all clinic appointments across physicians and date ranges
- Browse registered patients with booking counts
- Generate filtered operational reports and download formula-safe CSV exports

---

## 3. Technology Stack

- **Frontend**: React 19, TypeScript, Vite 8, Tailwind CSS v4, React Router v7, TanStack Query v5, React Hook Form + Zod, Lucide Icons
- **Backend**: Node.js 22 (ES Modules / JavaScript `.js`), Express.js, Mongoose (MongoDB), Zod validation, `bcryptjs`, `jsonwebtoken` (HttpOnly cookies), Helmet, `express-rate-limit`, Nodemailer
- **Database**: MongoDB (via `MONGODB_URI`, with automatic embedded `mongodb-memory-server` fallback for local preview and zero-config deployments)
- **Testing**: Vitest + Supertest

---

## 4. Architecture & Folder Structure

```text
├── server.ts                  # Unified dev (Vite middleware) & prod (dist/ static + API) entrypoint
├── frontend/
│   └── src/
│       ├── components/        # Reusable UI primitives, RoleToggle, ScheduleEditor, DetailModal
│       ├── context/           # AuthContext (cookie session), ToastContext
│       ├── layouts/           # PublicLayout & responsive AppShellLayout
│       ├── pages/
│       │   ├── auth/          # LoginPage, RegisterPage, ForgotPasswordPage
│       │   ├── patient/       # Dashboard, DoctorDirectory, BookAppointment, Appointments
│       │   ├── doctor/        # Dashboard, Appointments, Schedule, VerifyReference
│       │   ├── manager/       # Dashboard, Doctors, Appointments, Patients, Reports
│       │   └── shared/        # NotificationsPage, ProfilePage
│       ├── services/          # Typed API client modules (/api/v1/*)
│       └── types/             # Shared frontend TypeScript domain interfaces
└── backend/
    └── src/
        ├── config/            # env.js, db.js (external URI or embedded MongoDB fallback)
        ├── controllers/       # Express route handlers
        ├── middleware/        # Auth (JWT cookie + RBAC), CSRF header check, error & rate limiters
        ├── models/            # User, PatientProfile, DoctorProfile, DoctorSchedule, Appointment, Notification
        ├── routes/            # Versioned REST routes under /api/v1
        ├── seed/              # Idempotent demo dataset seeder
        ├── services/          # Auth, Email, Notification, Schedule, Appointment, User, Report
        ├── tests/             # Phase 1 & end-to-end workflow integration tests
        ├── utils/             # ApiError, ApiResponse, bookingRef generator, structured logger
        └── validators/        # Zod request schemas
```

---

## 5. Local Setup & Environment Variables

### Prerequisites
- Node.js `v22+`
- npm `v10+`
- Optional: External MongoDB connection string (`MONGODB_URI`). If omitted, the server automatically starts an embedded MongoDB instance and seeds demonstration data on boot.

### Installation
```bash
npm install
```

### Environment Configuration
Copy `.env.example` to `.env` if customizing values:
- `PORT` (default `3000`)
- `MONGODB_URI` (optional; uses embedded MongoDB when blank)
- `JWT_SECRET` (recommended in production; auto-generated per boot if omitted)
- `STAFF_REGISTRATION_CODE` (optional invite code for staff self-signup)
- `CANCELLATION_WINDOW_HOURS` (default `12`)
- `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM` (optional SMTP delivery; falls back to structured development email logging when unset)

---

## 6. Running the Application

### Unified Development Server (Recommended)
Runs Express API + Vite frontend on `http://localhost:3000`:
```bash
npm run dev
```

### Independent Client & Server Processes
```bash
# Terminal 1 — API server on port 5000
npm run dev:server

# Terminal 2 — Vite client on port 5173 (proxying /api to 5000)
npm run dev:client
```
Or run both concurrently:
```bash
npm run dev:split
```

### Production Build & Start
```bash
npm run build
NODE_ENV=production npm start
```

---

## 7. Seeding & Demo Credentials

The server automatically seeds demonstration data on boot if the database is empty. You can also seed or reset manually:
```bash
npm run seed
npm run seed:reset
```

| Role | Email | Password |
| :--- | :--- | :--- |
| **Patient (Awa Sowe)** | `patient@teranga.med` | `DemoUser123!` |
| **Doctor — Cardiology (Dr. Fatoumatta Touray)** | `dr.touray@teranga.med` | `DemoUser123!` |
| **Doctor — Pediatrics (Dr. Lamin Jallow)** | `dr.jallow@teranga.med` | `DemoUser123!` |
| **Doctor — Maternal & Antenatal Care (Dr. Mariama Njie)** | `dr.njie@teranga.med` | `DemoUser123!` |
| **Doctor — Medical Consultations & Reports (Dr. Ebrima Ceesay)** | `dr.ceesay@teranga.med` | `DemoUser123!` |
| **Doctor — Optical & Eye Care (Dr. Modou Bojang)** | `dr.bojang@teranga.med` | `DemoUser123!` |
| **Doctor — Diagnostic Laboratory & Examinations (Dr. Isatou Sanneh)** | `dr.sanneh@teranga.med` | `DemoUser123!` |
| **Clinic Manager (Alieu Badjie)** | `manager@teranga.med` | `DemoUser123!` |

One-click **Demo Patient / Demo Doctor / Demo Manager** fill buttons are also provided on `/login`.

---

## 8. API Overview (`/api/v1`)

- `GET /api/v1/health` — Service and MongoDB readiness check
- `POST /api/v1/auth/register`, `POST /api/v1/auth/register-staff`, `POST /api/v1/auth/login`, `POST /api/v1/auth/logout`, `GET /api/v1/auth/me`
- `GET /api/v1/doctors`, `GET /api/v1/doctors/specialties`, `GET /api/v1/doctors/:doctorId`, `GET /api/v1/doctors/:doctorId/available-slots?date=YYYY-MM-DD`
- `GET /api/v1/schedules/me`, `GET /api/v1/schedules/doctor/:doctorId`, `PUT /api/v1/schedules/doctor/:doctorId`
- `POST /api/v1/appointments`, `GET /api/v1/appointments`, `GET /api/v1/appointments/verify/:bookingReference`
- `PATCH /api/v1/appointments/:id/{approve|reject|cancel|complete|no-show}`
- `GET /api/v1/notifications`, `PATCH /api/v1/notifications/:id/read`, `PATCH /api/v1/notifications/read-all`
- `GET /api/v1/users/profile`, `PATCH /api/v1/users/profile`, `GET /api/v1/users/patients`, `GET|POST /api/v1/users/doctors`, `PATCH /api/v1/users/doctors/:doctorId`
- `GET /api/v1/reports/dashboard`, `GET /api/v1/reports/appointments`, `GET /api/v1/reports/appointments/export`

---

## 9. Testing & Verification

```bash
npm test      # Run Vitest + Supertest integration suite
npm run lint  # TypeScript check across frontend & backend
npm run build # Production Vite client bundle
```

---

## 10. Known Scope Boundaries & Deployment Notes

- Intentionally focused on **outpatient appointment scheduling, verification, and operational reporting** (excludes EMR/clinical charts, prescriptions, billing, and inpatient workflows).
- When deploying without an external `MONGODB_URI`, the embedded MongoDB instance stores state in ephemeral memory for zero-config demonstrations; attach a managed MongoDB URI (`MONGODB_URI`) and `JWT_SECRET` for persistent multi-instance production hosting.
