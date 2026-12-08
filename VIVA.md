# MediSlot Viva Preparation

## Simple explanations

### React useState
`useState` stores changing values such as form fields, appointments, loading and errors. Calling the setter causes React to redraw the component.

### Context API
`AuthContext` is shared authentication state. `login()` saves the user, role and token; `logout()` clears them and local storage.

### React Router
Routes connect URLs to pages without reload. `ProtectedRoute` redirects unauthenticated users. The `/doctor` route additionally checks the role.

### React.lazy and Suspense
`lazy()` imports DoctorPanel only when `/doctor` is opened. `Suspense` displays “Loading doctor tools...” until the component chunk arrives.

### Express middleware
Middleware functions run in sequence. `requestLogger` records completion; `authGuard` validates JWT; `authorize` checks roles; `validateAppointment` rejects bad booking input.

### JWT
The login endpoint signs the user's ID and role in a token. Protected endpoints verify it and place `{ id, role }` in `req.user`.

### bcrypt
bcrypt hashes passwords with a cost factor. Login compares the submitted password with the stored hash using `bcrypt.compare`.

### Mongoose schemas
Schemas define fields, types, validation and references. `{ timestamps: true }` adds `createdAt` and `updatedAt`. Compound indexes speed doctor/slot and patient/date queries.

### populate()
`populate("doctorId", "name specialization")` replaces the stored doctor ObjectId with selected doctor fields in the returned document.

### HTTP status codes
Use `201` for created records, `400` for invalid input, `401` for missing or invalid authentication, `403` for wrong permissions, `409` for conflicts, and `404` for missing resources.

### Cache HIT and MISS
MISS means the backend read MongoDB and stored the result for 60 seconds. HIT means it returned the cached doctors. Availability updates call `cache.del("doctors:all")`.

### EventEmitter
The shared EventEmitter sends `appointment-booked` after a successful save. The reminder listener waits two seconds and logs start/done. It is non-blocking for the HTTP response.

### Asynchronous processing
The event listener starts work but the API does not wait for it. HTTP completion can therefore be logged before the reminder is complete.

### Race condition
Two simultaneous requests can pass the same `findOne` availability check. A database transaction or unique active-slot constraint is required for atomic protection.

### Stateless architecture
Stateless API instances do not keep session state locally. JWT and shared services allow requests to reach any instance.

## Important source files

- `AuthContext.jsx`: owns user, token and role state and persistent browser storage.
- `ProtectedRoute.jsx`: blocks routes unless a token exists.
- `App.jsx`: defines routing and lazy loads DoctorPanel.
- `AppointmentCard.jsx`: presentational appointment details and status badge.
- `MyAppointmentsPage.jsx`: fetches and filters appointments and updates one card after cancellation.
- `server.js`: connects MongoDB, registers middleware and mounts routes.
- `authGuard.js`: validates Bearer JWT and fills `req.user`.
- `validateAppointment.js`: validates data before database operations.
- `User.js`, `Doctor.js`, `Appointment.js`: Mongoose schemas and indexes.
- `appointmentController.js`: booking, clash, cancellation and status transitions.
- `doctorController.js`: doctors and NodeCache MISS/HIT behavior.
- `appointmentEvents.js`: shared custom EventEmitter instance.
- `reminderListener.js`: listens once and starts asynchronous reminder work.

## Likely viva questions

1. Why use JWT instead of storing session state in Express?
2. Why is the password never returned?
3. How does bcrypt protect passwords?
4. What is the difference between authentication and authorization?
5. How does React Context avoid prop drilling?
6. Why is the fee not stored in React state?
7. Why normalize the appointment date to UTC midnight?
8. Why does cancellation free a slot?
9. What is `populate()`?
10. What does the compound Appointment index improve?
11. Why can a cache become inconsistent across backend instances?
12. What replacements solve scaling problems?
