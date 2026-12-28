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
