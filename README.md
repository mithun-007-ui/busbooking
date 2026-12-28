# NBS & KBS Travels (Sakura Travels) — Bus Ticket Booking Web Application

A responsive, modern intercity bus ticket booking frontend prototype built with **React.js**, **Vite**, **Tailwind CSS**, and **React Router DOM**.

> **Frontend Prototype Notice:** This application currently runs completely on the frontend using structured mock data (`frontend/src/data/`) and browser `localStorage` for persistence. It does not connect to a live backend server, SQL database, or real payment gateway.

---

## Project Objective

To deliver an intuitive, beginner-friendly, and complete bus ticket booking experience for passengers—from route search and interactive seat selection to coupon discounts, simulated bus tracking, reviews, and support—alongside a dedicated Admin Dashboard for managing fleet, routes, bookings, users, reviews, complaints, and offers.

---

## Features

### Customer Interface
- **User Registration & Login:** Demo account creation, login with Show/Hide password, Remember Me, and My Profile editing (`localStorage`).
- **Bus Search:** Searchable From/To city and boarding/dropping stop dropdowns with same-city prevention, swap button, and journey date picker.
- **Bus Listings:** Filter by AC/Non-AC, Sleeper/Seater, departure/arrival time, price range, minimum seats, and bus operator; sort by Cheapest, Highest Rated, Earliest Departure, or Shortest Duration.
- **Seat Selection:** Interactive Sleeper (2+1 Lower/Upper berths) and Seater (2+2) cabin layouts with color-coded seat legend, 6-seat booking limit, and dynamic fare calculation.
- **Boarding & Dropping Point Selection:** Separate radio-button selection cards with full address and departure/arrival timings.
- **Passenger Details:** One validated form per selected seat plus mobile number and email contact details.
- **Booking Review & Confirmation:** Complete trip summary, Terms & Conditions gate, instant demo booking ID (`SKR-XXXXXX`), and confirmation screen.
- **My Bookings:** View confirmed, cancelled, and completed bookings; search by Booking ID; inspect full details modal; cancel confirmed bookings with confirmation popup.
- **Offers & Coupons:** 5 featured offers on the homepage and full coupon validation (`FIRST10`, `SAKURA15`, `SAVE100`, `WEEKEND20`, `TRAVEL200`, `FESTIVE25`) during Booking Review.
- **Bus Tracking Simulation:** Simulated route map, `setInterval`-based movement, 5-stage journey status, vertical stop timeline, and demo driver contact card.
- **Ratings & Reviews:** 5-star breakdown dashboard, review submission for completed journeys, and edit/delete management.
- **Customer Support:** Demo contact details, 10 searchable accordion FAQs, complaint submission (`CMP-XXXXXX`), and private My Complaints status list.

### Admin Dashboard
- **Admin Login:** Separate admin portal (`/admin/login`) with `localStorage` session persistence.
- **Dashboard Overview:** Live KPI cards calculated from frontend data, 3 CSS charts (Bookings by Status, Revenue Overview, Ratings Distribution), and Recent Activity feed.
- **Management Modules:** Manage Buses, Manage Routes (including boarding/dropping points), Manage Bookings, Manage Users (passwords hidden), Manage Reviews, Manage Complaints, and Manage Offers.

---

## Technologies Used

- **React 18** (`useState`, `useEffect`, `useContext`, `useRef`, `useMemo`)
- **Vite 6** (Development server & production bundler)
- **JavaScript (JSX)**
- **Tailwind CSS 3** (Custom design tokens & responsive utilities)
- **React Router DOM 6** (Client-side routing & layouts)
- **Lucide React** & **Material Symbols** (UI icons)
- **Browser `localStorage`** (Frontend demo persistence)

---

## Installation Instructions

1. **Clone the repository**
   ```bash
   git clone <your-repository-url>
   ```
2. **Open the frontend folder**
   ```bash
   cd BusBooking/frontend
   ```
3. **Install dependencies**
   ```bash
   npm install
   ```
4. **Start the development server**
   ```bash
   npm run dev
   ```
5. **Build for production**
   ```bash
   npm run build
   ```

---

## Project Structure

```text
BusBooking/
├── .gitignore
├── DOCUMENTATION.md          # Detailed architecture & workflow guide
├── README.md
└── frontend/
    ├── index.html
    ├── package.json
    ├── tailwind.config.js
    ├── public/
    │   └── logo.jpg
    └── src/
        ├── assets/images/    # Coach photos & brand logo
        ├── components/       # Reusable UI, layout & dropdown components
        ├── constants/        # Centralized route paths (routes.js)
        ├── context/          # AuthContext, DataContext, BookingContext
        ├── data/             # Mock buses, stops, routes, offers, users, bookings
        ├── layouts/          # MainLayout, UserLayout, AdminLayout
        ├── pages/            # Customer pages & admin/ management pages
        ├── services/         # localStorage helper (storageService.js)
        └── utils/            # Formatting helpers
```

---

## Demo Information

> These credentials are intentionally configured for **frontend demonstration only**. Do not use `localStorage` authentication in production.

- **Customer Demo Account:** `user@gmail.com` / `user123` (or register a new account on `/register`)
- **Admin Demo Account:** `admin@sakuratravels.com` / `admin123` (on `/admin/login` or `/login`)

---

## Screenshots

*Add application screenshots here before final submission:*

- Homepage & Route Search (`screenshots/home.png`)
- Bus Listings & Filters (`screenshots/search-results.png`)
- Seat Selection & Booking Summary (`screenshots/seat-selection.png`)
- Bus Tracking Simulation (`screenshots/track-bus.png`)
- Admin Dashboard (`screenshots/admin-dashboard.png`)
