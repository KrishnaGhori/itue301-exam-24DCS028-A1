# MediSlot Clinic Appointment Booking System

**Course:** ITUE301 — Advanced Web Development Frameworks (Set B)  
**University / Institute:** CHARUSAT — DEPSTAR  
**Student Roll Number:** 24DCS028  
**Batch:** A1  

MediSlot is a full-stack MERN appointment system created for the ITUE301 Set B practical examination. It allows patients to register and login, book appointments, view filters, and cancel bookings. Doctors can manage availability and appointment progress.

## Technology stack

- React 19, Vite, React Router DOM, Context API
- Node.js, Express.js
- MongoDB and Mongoose
- bcrypt, JSON Web Tokens, node-cache
- Fetch API and CSS3

## Features

- JWT login and role-based routes
- Controlled appointment booking form with server-calculated fees
- Combined status and visit-type filters
- Cancellation without a full list refetch
- Doctor availability updates
- Validated REST API and structured errors
- 60-second in-memory doctor cache
- Asynchronous EventEmitter reminder listener

## Required folder structure

```text
frontend/
  public/
  src/components/
  src/context/
  src/pages/
  src/services/
backend/
  config/
  controllers/
  middleware/
  models/
  routes/
  events/
  listeners/
  utils/
  scripts/
README.md
.gitignore
```

## Prerequisites

- Node.js 18 or newer
- npm
- MongoDB local installation or MongoDB Atlas
- Postman or Thunder Client
- Modern browser with DevTools

## Installation

```powers
cd backend
npm install
copy .env.example .env

cd ../frontend
npm install
copy .env.example .env
```

## MongoDB Atlas & Environment Setup

Create a MongoDB Atlas cluster (or local MongoDB instance), add a database user, and whitelist your IP address in Network Access.  
Copy `.env.example` to `.env` in `backend/` and `frontend/`, then configure `backend/.env` with your `MONGO_URI`, a private `JWT_SECRET`, and `PORT=5000`.

Example (`backend/.env.example`):

```text
MONGO_URI=mongodb+srv://<username>:<password>@<cluster>/<database>
JWT_SECRET=replace_with_a_long_random_secret
PORT=5000
```

Example (`frontend/.env.example`):

```text
VITE_API_URL=http://localhost:5000/api/v1
```

Do not commit `.env`. Use the `.env.example` files.

## Seed doctors

```powers
cd backend
npm run seed
```

This inserts three doctors, including one unavailable doctor.

## Run backend

```powers
cd backend
npm start
```

Alternative:

```powers
node server.js
```

## Run frontend

```powers
cd frontend
npm run dev
```

Open the Vite URL shown in the terminal, usually `http://localhost:5173`.

## API endpoints

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| POST | `/api/v1/auth/register` | Public | Register a new patient account (always `patient` role) |
| POST | `/api/v1/auth/login` | Public | Authenticate user and return 1-hour JWT |
| GET | `/api/v1/doctors` | Public | List all doctors (cached for 60s with `X-Cache`) |
| PATCH | `/api/v1/doctors/:id` | Doctor | Toggle/update doctor availability and invalidate cache |
| POST | `/api/v1/appointments` | Patient | Book appointment, compute fee, emit reminder event |
| GET | `/api/v1/appointments/my` | Patient | List logged-in patient's appointments (newest first) |
| PATCH | `/api/v1/appointments/:id/cancel` | Patient (owner) | Cancel a `booked` appointment and free the slot |
| PATCH | `/api/v1/appointments/:id/status` | Doctor | Advance status (`booked` → `checked-in` → `in-consultation` → `completed`) |

## Example requests

Register:

```json
POST /api/v1/auth/register
{
  "name": "Patient One",
  "email": "patient@example.com",
  "password": "StrongPassword123",
  "phone": "9876543210"
}
```

Login:

```json
POST /api/v1/auth/login
{
  "email": "patient@example.com",
  "password": "StrongPassword123"
}
```

Book:

```json
POST /api/v1/appointments
Authorization: Bearer <TOKEN>
{
  "doctorId": "<DOCTOR_ID>",
  "date": "2026-12-10",
  "timeSlot": "09:30",
  "visitType": "video"
}
```

The client-supplied fee is ignored. The backend obtains the doctor fee and calculates 80% for video visits.

## Authentication

Login or register first, then copy the JWT token. Send it as `Authorization: Bearer <TOKEN>`. Tokens expire after one hour and embed `id` and `role`. Role-based access is enforced by `authGuard` (JWT verification) and `authorize(...roles)`.

## Database Schema & Indexes

- **User**: `name`, `email` (unique, lowercase), `password` (bcrypt hash, `select: false`), `phone` (10-digit regex), `role` (`patient` | `doctor` | `admin`), `timestamps: true`.
- **Doctor**: `name`, `specialization`, `consultationFee` (`min: 100`, `max: 5000`), `isAvailable` (boolean), `timestamps: true`.
- **Appointment**: `appointmentNo` (unique), `patientId` (ref `User`), `doctorId` (ref `Doctor`), `date` (UTC midnight), `timeSlot` (enum `09:00`–`12:30`), `visitType` (`in-person` | `video`), `fee`, `status` (`booked` | `checked-in` | `in-consultation` | `completed` | `cancelled`), `timestamps: true`.
- **Indexes on `Appointment`**:
  - `{ doctorId: 1, date: 1, timeSlot: 1 }` with `unique: true` and `partialFilterExpression` on active statuses (`booked`, `checked-in`, `in-consultation`, `completed`) to prevent concurrent double-booking while allowing cancelled slots to be rebooked.
  - `{ patientId: 1, date: -1 }` for fast patient appointment history queries.

## Business Rules & Fee Calculation

- **Server-side fee calculation**: Client-supplied fees are ignored. `in-person` visits charge the doctor's full `consultationFee`; `video` visits charge `Math.round(consultationFee * 0.8)` (80% rounded to nearest rupee).
- **Slot & Doctor rules**: Dates are normalized to UTC midnight and cannot be in the past. Unavailable or nonexistent doctors return `400`. Duplicate active slots return `409`.
- **Cancellation & Status workflow**: Only the appointment owner can cancel a `booked` appointment. Doctors can only advance status forward: `booked` → `checked-in` → `in-consultation` → `completed`.

## Richardson Maturity Model

This API reaches **Level 2 (HTTP resources and verbs)**. It uses resource-oriented URLs plus the standard HTTP methods and status codes. It does not implement HATEOAS link discovery, so it is not Richardson Level 3.

## Lazy loading evidence

The following are actual build results from this workspace:

| Build | Main JavaScript | Doctor chunk |
|---|---:|---:|
| Before lazy loading | 268.41 kB (84.97 kB gzip) | Not present |
| After lazy loading | 270.50 kB (85.74 kB gzip) | 0.64 kB (0.36 kB gzip) |

Capture build output as an image for the report. The separate chunk is `assets/DoctorPanel-CmAAalXp.js`; the exact hash may change after another build.

To verify network loading:

1. Run `npm run build` and `npm run preview`.
2. Open Chrome DevTools, choose Network, and enable Slow 3G.
3. Load the login page and confirm that the DoctorPanel chunk is absent.
4. Login as a doctor and open `/doctor`.
5. The DoctorPanel chunk should download only during that navigation.

## Cache measurement table

| Request | Trial 1 | Trial 2 | Trial 3 | Average |
|---|---:|---:|---:|---:|
| MISS | 100.05 ms | 75.42 ms | 255.26 ms | 143.58 ms |
| HIT | 16.07 ms | 14.83 ms | 13.59 ms | 14.83 ms |

Postman instructions:

1. Restart the backend or wait for the old cache entry to expire.
2. Send `GET /api/v1/doctors` three times after each cache clear and record the Postman time with `X-Cache: MISS`.
3. Send the request three more times without clearing the cache and record `X-Cache: HIT`.
4. Replace the placeholders with measured values and calculate the average.

The MISS response should be slower than the HIT response because it reads MongoDB, while HIT uses the process memory.

## Actual completion audit

The Atlas database was connected and contains the application collections `users`, `doctors`, and `appointments`. Doctor seeding succeeded with three records. Registration, login, duplicate email, patient-only appointment booking, double-booking conflict, appointment listing, cancellation, doctor-only availability update, and forward status transitions were tested against the running API.

Concurrent booking test: one request returned 201 and the simultaneous duplicate returned 409. The active-slot unique index is installed in MongoDB. Patient access to the doctor availability endpoint returned 403.

## EventEmitter processing

`POST /appointments` emits `appointment-booked` after saving. The listener receives the event and starts a two-second timer. `emit()` is asynchronous with respect to the waiting listener task because the listener does not return a promise to the API response. The HTTP 201 response can complete before `[REMINDER] done`.

## Scaling analysis

Three backend instances have separate in-memory `node-cache` stores, so cache contents and invalidations become inconsistent across instances; Redis provides a shared cache. Similarly, an in-process `EventEmitter` only notifies listeners in the instance that emitted the event and is not durable if the process restarts; a message broker or durable job queue (e.g., RabbitMQ or BullMQ) is required for reliable cross-instance reminders. Simultaneous `findOne`-then-`create` checks across multiple instances are not atomic, so database-enforced unique partial indexes or transactions are essential to prevent double bookings. Finally, stateless JWT authentication (carrying user `id` and `role` in a signed token) allows any backend instance to verify requests independently without shared session memory.

## Screenshot evidence checklist

All seven required screenshots are stored in `submission/screenshots/`:

1. `01-my-appointments.png` — MyAppointmentsPage with cards, status badges, and combined filters
2. `02-booking-201.png` — Postman `POST /api/v1/appointments` returning `201 Created`
3. `03-double-booking-409.png` — Postman duplicate booking returning `409 Conflict`
4. `04-lazy-loading-slow-3g.png` — Build output and Chrome DevTools Slow 3G `DoctorPanel` chunk load
5. `05-cache-miss-hit.png` — Postman `GET /api/v1/doctors` `X-Cache: MISS` and `HIT` headers
6. `06-reminder-async-logs.png` — Backend terminal showing `POST 201` before `[REMINDER] done`
7. `07-mongodb-appointment.png` — MongoDB Compass/Atlas saved Appointment document

## Future improvements

- Replace in-memory `node-cache` with Redis for multi-instance cache coherence.
- Move `EventEmitter` reminders to a durable queue (e.g., BullMQ + Redis) with retry support.
- Add interactive doctor schedule management and status-transition UI inside `DoctorPanel`.

## Git submission

The repository folder name must include the student's roll number and batch:

```text
itue301-exam-[ROLLNO]-[BATCH]
```

Commands:

```powers
git init
git add .
git commit -m "Complete MediSlot ITUE301 practical examination"
git branch -M main
git remote add origin <YOUR_GITHUB_REPOSITORY_URL>
git push -u origin main
git rev-parse HEAD
```

Do not invent the GitHub URL. Do not commit `.env`, `node_modules`, or `dist`.
