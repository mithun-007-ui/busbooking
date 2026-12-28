# Sakura Travels – Backend API

Beginner-friendly Node.js + Express.js backend for the **Sakura Travels** bus booking application using JSON file storage, `bcryptjs` password hashing, and JWT authentication.

## Tech Stack
- Node.js
- Express.js
- JSON file storage (`backend/data/*.json`)
- `bcryptjs`
- `jsonwebtoken`
- `cors`
- `dotenv`

## Project Structure
```text
backend/
  config/
  controllers/
    adminController.js
    authController.js
    bookingController.js
    busController.js
    complaintController.js
    offerController.js
    routeController.js
    reviewController.js
  data/
    bookings.json
    buses.json
    complaints.json
    offers.json
    reviews.json
    routes.json
    users.json
  middleware/
    adminMiddleware.js
    authMiddleware.js
  models/
  routes/
    adminRoutes.js
    authRoutes.js
    bookingRoutes.js
    busRoutes.js
    complaintRoutes.js
    offerRoutes.js
    reviewRoutes.js
    routeRoutes.js
    stopRoutes.js
  scripts/
    seedAdmin.js
  services/
    jsonStorage.js
  .env.example
  .gitignore
  API_DOCUMENTATION.md
  package.json
  README.md
  server.js
```

## Setup & Installation
1. Navigate to the backend folder:
   ```bash
   cd backend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Configure `.env` (see `.env.example`):
   ```env
   PORT=5000
   FRONTEND_URL=http://localhost:5173
   JWT_SECRET=your_secure_random_secret
   JWT_EXPIRES_IN=1d
   ```
4. (Optional) Create an admin account from `.env` (`ADMIN_EMAIL`, `ADMIN_PASSWORD`):
   ```bash
   node scripts/seedAdmin.js
   ```
5. Start the server:
   - Production / standard: `npm start`
   - Development (auto-reload): `npm run dev`

Server runs on `http://localhost:5000`. Verify with `GET http://localhost:5000/api/health`.

See [API_DOCUMENTATION.md](./API_DOCUMENTATION.md) for all endpoints, request bodies, and sample responses.
