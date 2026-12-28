# NBS & KBS Travels (Sakura Travels) — Project Documentation

## 1. Project Overview
NBS & KBS Travels is a responsive frontend bus ticket booking web application built with React.js, Tailwind CSS, and React Router DOM. It allows passengers to search intercity routes across India, pick seats on Sleeper or Seater coaches, choose boarding and dropping points, apply discount coupons, confirm demo bookings, simulate bus tracking, submit reviews, and raise support complaints—while giving administrators a dedicated portal to manage the platform.

---

## 2. Problem Statement
Intercity bus passengers often face cluttered booking forms, unclear boarding/dropping point details, hidden seat layouts, and disconnected post-booking tools for tracking or support. Operators also need a straightforward way to manage coaches, routes, bookings, offers, and customer feedback.

## 3. Proposed Solution
A clean, unified single-page React application divided into two distinct interfaces:
- **Customer Portal** for searching, booking, tracking, reviewing, and getting support.
- **Admin Console** for managing buses, routes, bookings, users, reviews, complaints, and coupon offers—with changes reflected immediately across the customer portal via React Context and `localStorage`.

---

## 4. System Architecture
The application uses a **frontend-only client architecture**:
- **Routing (`App.jsx` & `routes.js`):** Separates public/booking pages (`MainLayout`), customer account pages (`UserLayout`), and admin console pages (`AdminLayout`).
- **Global State (`context/`):**
  - `DataContext`: Manages buses, stops, routes, schedules, bookings, users, notifications, and refunds.
  - `AuthContext`: Manages customer and admin demo sessions.
  - `BookingContext`: Holds the active booking draft (selected route, bus, seats, boarding/dropping points, passengers, coupon code, confirmed booking).
- **Persistence (`services/storageService.js`):** Reads and writes JSON state to browser `localStorage` so data survives page reloads.

---

## 5. Technologies Used
- **React 18** (`useState`, `useEffect`, `useContext`, `useRef`, `useMemo`)
- **Vite 6** (Fast dev server and production bundler)
- **Tailwind CSS 3** (Utility-first styling with centralized color palette)
- **React Router DOM 6** (Client-side routing and nested layouts)
- **Lucide React & Google Material Symbols** (Icons)

---

## 6. Customer Workflow
1. **Homepage (`/`):** Select Source city/stop, Destination city/stop (with swap & search), and Journey Date, or pick one of the 5 featured offers.
2. **Search Results (`/search`):** Browse 15+ demo buses per supported route; filter by AC/Non-AC, Sleeper/Seater, departure/arrival time, price, seats, and operator; sort results.
3. **Seat Selection (`/bus/:busId/seats`):** View bus details and pick up to 6 seats on Sleeper (2+1) or Seater (2+2) layouts.
4. **Boarding & Dropping (`/booking/boarding-dropping`):** Choose one boarding point and one dropping point.
5. **Passenger Details (`/booking/passengers`):** Fill validated passenger details for each selected seat and contact details.
6. **Booking Review (`/booking/summary`):** Review all details, apply or remove a coupon code, accept Terms & Conditions, and confirm.
7. **Booking Confirmation (`/booking/confirmation`):** View generated Booking ID (`SKR-XXXXXX`) and ticket summary.
8. **My Bookings (`/my-bookings`):** Filter/search bookings, inspect full details modal, track confirmed buses, or cancel bookings.
9. **Track My Bus (`/track-bus`):** View simulated route map, 5-stage progress, vertical timeline, and demo driver info.
10. **Ratings & Reviews (`/reviews`):** View rating breakdown and submit/edit/delete reviews for completed journeys.
11. **Help & Support (`/help`):** Search 10 FAQs, view demo contact info, and submit/track private complaints.

---

## 7. Admin Workflow
1. **Admin Login (`/admin/login`):** Sign in with demo admin credentials (`admin@sakuratravels.com` / `admin123`).
2. **Dashboard (`/admin/dashboard`):** Inspect real-time KPI cards, 3 charts (Bookings by Status, Revenue Overview, Ratings Distribution), and Recent Activity.
3. **Manage Buses (`/admin/buses`):** Add, edit, activate/deactivate, or delete coaches.
4. **Manage Routes (`/admin/routes`):** Add, edit, or delete routes and manage boarding/dropping stops.
5. **Manage Bookings (`/admin/bookings`):** Search, filter, inspect details, or cancel bookings.
6. **Manage Users (`/admin/users`):** Search registered demo users and inspect profile details (passwords hidden).
7. **Manage Reviews (`/admin/reviews`):** Filter by star rating and delete inappropriate reviews.
8. **Manage Complaints (`/admin/complaints`):** Update complaint statuses (`Submitted`, `Under Review`, `Resolved`).
9. **Manage Offers (`/admin/offers`):** Create, edit, activate/deactivate, and delete promo codes.

---

## 8. Important Components & Pages
- `Navbar.jsx` & `Footer.jsx`: Shared responsive header and footer across customer pages.
- `LocationDropdown.jsx`: Reusable searchable city/stop dropdown grouped hierarchically by city.
- `SeatSelectionPage.jsx`: Interactive Sleeper/Seater cabin map and fare calculator.
- `BoardingDroppingPage.jsx`, `PassengerDetailsPage.jsx`, `BookingSummaryPage.jsx`, `BookingConfirmationPage.jsx`: Multi-step checkout flow.
- `TrackBusPage.jsx`: Simulated bus movement using `setInterval`.
- `AdminLayout.jsx`: Persistent admin sidebar with responsive mobile drawer.

---

## 9. Mock Data Structure (`frontend/src/data/`)
- `busesData.js`: 840+ demo bus records (15+ per direction across 28 bidirectional routes).
- `stopsData.js`: City/stop list, `ROUTE_CONNECTIONS`, and `normalizeCityName()` helper.
- `routesData.js`: Popular intercity route definitions.
- `offersData.js`: 6 demo coupon offers and `validateAndCalculateCoupon()` helper.
- `bookingsData.js`: Sample initial bookings.
- `usersData.js`: Sample demo customer and admin accounts.

---

## 10. `localStorage` Usage
All keys are stored locally in the browser:
- `sakura_buses`, `sakura_stops`, `sakura_routes`, `sakura_schedules`
- `sakura_bookings`, `sakura_booking_draft`
- `sakura_users_list`, `sakura_current_user`, `sakura_admin_user`, `sakura_remembered_email`
- `sakura_reviews`, `sakura_complaints`, `sakura_offers`, `sakura_notifications`

---

## 11. Current Limitations
- Frontend-only prototype: data is stored per browser in `localStorage` rather than a shared database.
- Simulated bus tracking (`setInterval`) and mock demo payment/booking confirmation (no live GPS or payment gateway).
- Demo authentication is for UI demonstration only and not suitable for production security.

## 12. Future Improvements
- Connect to a Node.js + Express/HTTP backend with Microsoft SQL Server (`SakuraTravelsDB`) and HttpOnly cookie authentication.
- Integrate a real payment gateway (Razorpay / Stripe / UPI) and live GPS bus telemetry.
- Add downloadable PDF e-tickets and automated email/SMS notifications.
