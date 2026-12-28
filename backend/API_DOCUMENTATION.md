# Sakura Travels – API Documentation

Base URL: `http://localhost:5000/api`

Authentication header for protected routes:
```http
Authorization: Bearer <JWT_TOKEN>
```

---

## 1. Health & Welcome
- `GET /` – Returns `{ "success": true, "message": "Welcome to Sakura Travels API" }`.
- `GET /api/health` – Returns `{ "success": true, "message": "Sakura Travels backend is running" }`.

---

## 2. Authentication (`/api/auth`)

### `POST /api/auth/register` (Public)
Request body:
```json
{
  "name": "Test User",
  "email": "test@gmail.com",
  "mobile": "9876543210",
  "password": "password123"
}
```
Response (`201`):
```json
{
  "success": true,
  "message": "Registration successful",
  "user": {
    "id": "USER001",
    "name": "Test User",
    "email": "test@gmail.com",
    "mobile": "9876543210",
    "role": "user"
  }
}
```

### `POST /api/auth/login` (Public)
Request body: `{ "email": "test@gmail.com", "password": "password123" }`  
Response (`200`): `{ "success": true, "message": "Login successful", "token": "<JWT>", "user": { ... } }`  
Errors: `400` missing/invalid input, `401` invalid credentials.

### `GET /api/auth/me` (Protected)
Response (`200`): `{ "success": true, "user": { "id", "name", "email", "mobile", "role" } }`

### `PUT /api/auth/profile` (Protected)
Request body: `{ "name": "Updated Name", "mobile": "9123456780" }`  
Note: `email`, `password`, and `role` cannot be updated through this endpoint (`400`).

---

## 3. Buses (`/api/buses`)
- `GET /api/buses` – Public. Optional `?busType=...` filter.
- `GET /api/buses/:id` – Public. Returns `404` if not found.
- `POST /api/buses` – **Admin only**. Required: `busNumber`, `busName`, `busType`, `operator`, `routeId`, `departureTime`, `arrivalTime`, `duration`, `price`, `totalSeats`.
- `PUT /api/buses/:id` – **Admin only**. Updates bus fields.
- `DELETE /api/buses/:id` – **Admin only**. Deletes bus (`404` if not found).

---

## 4. Routes & Stops (`/api/routes`, `/api/stops`)
- `GET /api/routes` – Public. Optional `?source=...&destination=...` filters.
- `GET /api/routes/:id` – Public. Returns `404` if not found.
- `POST /api/routes` – **Admin only**. Required: `source`, `destination`, `distance`, `estimatedDuration`. Optional: `boardingPoints`, `droppingPoints`, `intermediateStops`.
- `PUT /api/routes/:id` – **Admin only**.
- `DELETE /api/routes/:id` – **Admin only**.
- `GET /api/stops` – Public. Returns `{ "success": true, "count": ..., "stops": ["Coimbatore — Gandhipuram", ...], "cities": { "Coimbatore": [...] } }`.

---

## 5. Bookings (`/api/bookings`)
- `POST /api/bookings` *(Protected)* – Creates a confirmed booking, verifies price & optional `couponCode`, prevents double-booking seats (`409`), and updates `bookedSeats` & `availableSeats` in `buses.json`.
  Request body:
  ```json
  {
    "busId": "BUS001",
    "journeyDate": "2026-12-30",
    "selectedSeats": ["L1", "L2"],
    "passengers": [
      { "name": "Aarav", "age": 25, "gender": "Male" },
      { "name": "Diya", "age": 24, "gender": "Female" }
    ],
    "boardingPoint": { "name": "Gandhipuram", "time": "21:30" },
    "droppingPoint": { "name": "Koyambedu", "time": "06:00" },
    "couponCode": "FIRST10"
  }
  ```
- `GET /api/bookings` *(Protected)* – Returns only the logged-in user's bookings.
- `GET /api/bookings/admin/all` *(Admin only)* – Returns all bookings.
- `GET /api/bookings/:id` *(Protected, Owner or Admin)* – Returns one booking (`403` for other users).
- `PUT /api/bookings/:id/cancel` *(Protected, Owner or Admin)* – Sets status to `Cancelled` and releases seats back to the bus.

---

## 6. Reviews (`/api/reviews`)
- `GET /api/reviews` *(Public)* – Optional `?busId=...`.
- `POST /api/reviews` *(Protected)* – Body: `{ "busId": "BUS001", "rating": 5, "comment": "Great journey!" }` (`rating` 1–5).
- `PUT /api/reviews/:id` *(Protected, Owner or Admin)* – Updates `rating` / `comment`.
- `DELETE /api/reviews/:id` *(Protected, Owner or Admin)* – Deletes review.

---

## 7. Complaints (`/api/complaints`)
- `POST /api/complaints` *(Protected)* – Body: `{ "subject": "...", "description": "...", "bookingId": "BK001" }`.
- `GET /api/complaints` *(Protected)* – Users see their own; admins see all.
- `GET /api/complaints/:id` *(Protected, Owner or Admin)*.
- `PUT /api/complaints/:id` *(Admin only)* – Updates `status` (`Pending`, `In Progress`, `Resolved`, `Rejected`) and `adminNote`.
- `DELETE /api/complaints/:id` *(Protected, Owner or Admin)*.

---

## 8. Offers & Coupons (`/api/offers`)
- `GET /api/offers` *(Public)* – Returns all offers from `offers.json`.
- `POST /api/offers/validate` *(Public)* – Body: `{ "code": "FIRST10", "amount": 1000 }`. Returns `discountAmount` and `finalAmount`.
- `POST /api/offers` *(Admin only)* – Creates a new offer.
- `PUT /api/offers/:id` *(Admin only)* – Updates an offer.
- `DELETE /api/offers/:id` *(Admin only)* – Deletes an offer.

---

## 9. Admin Dashboard (`/api/admin`) — Admin Only
- `GET /api/admin/dashboard` – Summary stats (`totalUsers`, `totalBuses`, `totalRoutes`, `totalBookings`, `activeBookings`, `cancelledBookings`, `totalRevenue`, `recentBookings`).
- `GET /api/admin/users` – All users (without passwords).
- `GET /api/admin/bookings` – All bookings.
- `GET /api/admin/buses` – All buses.
- `GET /api/admin/revenue` – Revenue & booking count summary.

---

## Common Error Responses
- `400 Bad Request` – Missing or invalid fields / invalid coupon
- `401 Unauthorized` – Missing/invalid JWT or wrong login credentials
- `403 Forbidden` – Admin permission required or non-owner access
- `404 Not Found` – Resource ID not found
- `409 Conflict` – Duplicate email/coupon or already-booked seats
- `500 Internal Server Error` – Unexpected server/file error
