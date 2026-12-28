# Sakura Travels (NBS & KBS Travels) – Complete Frontend Code Explanation & Team Lead Preparation Guide

This guide explains the **actual React.js frontend source code** inside `C:\Users\admin\OneDrive\Desktop\BusBooking\frontend` in simple, beginner-friendly English so you can confidently walk your Team Lead through every folder, file, hook, workflow, and architectural decision.

---

## 1. Complete Folder Structure

```text
frontend/
├── index.html                        # Single HTML shell with <div id="root"></div> and Google Fonts
├── package.json                      # Project metadata, scripts (dev/build/preview), and dependencies
├── package-lock.json                 # Exact locked dependency versions
├── postcss.config.js                 # PostCSS config enabling Tailwind CSS & Autoprefixer
├── tailwind.config.js                # Custom colors, fonts, shadows, and border radii
├── vite.config.js                    # Vite dev/build configuration with @vitejs/plugin-react
├── public/
│   └── logo.jpg                      # Public logo asset
└── src/
    ├── main.jsx                      # Entry point: mounts <App /> into #root inside <StrictMode>
    ├── App.jsx                       # Root component: wraps Context Providers + BrowserRouter + all <Route>s
    ├── index.css                     # Tailwind directives + CSS variables + base/animation utilities
    ├── assets/
    │   └── images/                   # Route & hero images + nbs-kbs-logo.jpg
    ├── constants/
    │   └── routes.js                 # Centralized ROUTES object and dynamic path helper functions
    ├── context/
    │   ├── contextInstances.js       # Creates AuthContext, DataContext, and BookingContext objects
    │   ├── AuthContext.jsx           # Authentication state, JWT restore, login, register, profile, adminLogin
    │   ├── DataContext.jsx           # Fetches buses/routes from backend + manages localStorage data
    │   └── BookingContext.jsx        # Multi-step booking draft (search, seats, boarding/dropping, passengers)
    ├── data/                         # Initial/fallback mock datasets (stopsData, offersData, bookingsData, etc.)
    ├── layouts/
    │   ├── MainLayout.jsx            # Sticky Navbar + <Outlet /> + conditional Footer (hidden on /login, /register)
    │   ├── UserLayout.jsx            # Authenticated customer dashboard layout
    │   └── AdminLayout.jsx           # Admin sidebar + top bar + drawer (guards admin-only routes)
    ├── components/
    │   ├── booking/BookingSteps.jsx  # Step progress indicator across Seat -> Boarding -> Passenger -> Summary
    │   ├── common/                   # Reusable UI: Navbar, Footer, ProtectedRoute, Button, Input, Modal, Badge, etc.
    │   └── home/LocationDropdown.jsx # Searchable From/To city & stop dropdown with outside-click & keyboard handling
    ├── pages/                        # Customer-facing pages (Home, Search, SeatSelection, Boarding, Passenger, etc.)
    │   └── admin/                    # Admin console pages (Dashboard, Buses, Routes, Bookings, Users, Reviews, etc.)
    ├── services/
    │   ├── api.js                    # Reusable Fetch API client (apiGet, apiPost, apiPut, apiDelete) + JWT helpers
    │   └── storageService.js         # Safe localStorage wrapper (loadFromStorage, saveToStorage, removeFromStorage)
    └── utils/
        └── formatters.js             # Date/currency formatting helpers (e.g., getTodayDateString)
```

---

## 2. Project Architecture

### How the Application Starts & Runs
1. **HTML Shell (`index.html`):** Browser loads `index.html`, which contains `<div id="root"></div>` and loads `src/main.jsx` as an ES module.
2. **React Mount (`src/main.jsx`):** `createRoot(document.getElementById('root')).render(<StrictMode><App /></StrictMode>)` mounts React into the DOM.
3. **Global Providers (`src/App.jsx`):** `App` wraps the entire app in three Context Providers:
   - `<DataProvider>` (buses, routes, stops, bookings, notifications, refunds)
   - `<AuthProvider>` (logged-in customer/admin user, JWT session restoration)
   - `<BookingProvider>` (temporary booking draft across the multi-step checkout flow)
4. **Routing (`BrowserRouter` + `Routes`):** React Router matches the current URL against `<Route>` definitions:
   - Public pages (`/`, `/login`, `/register`, `/contact`, `/faq`, `/help`, `/privacy-policy`, `/terms`)
   - Protected customer pages wrapped in `<ProtectedRoute />` (`/search`, `/bus/:busId/seats`, `/booking/*`, `/my-bookings`, `/offers`, `/profile`, `/dashboard`, `/refunds`, `/notifications`, `/settings`)
   - Protected admin pages wrapped in `<AdminLayout />` (`/admin/*`)
5. **Backend & `localStorage` Communication:**
   - **Backend (`http://localhost:5000/api` via `services/api.js`):** Handles user registration/login/profile (`AuthContext`) and buses/routes CRUD (`DataContext`). Only the JWT token (`sakura_auth_token`) is stored in `localStorage` for session persistence—never passwords.
   - **`localStorage` (`services/storageService.js`):** Stores the in-progress `bookingDraft` (`sakura_booking_draft`), remembered login email (`sakura_remembered_email`), and frontend-only modules that do not yet have connected frontend calls (bookings list, schedules, stops, notifications).

### Architecture Diagram
```text
  [ index.html (#root) ]
           |
           v
  [ src/main.jsx ]  ---> loads src/index.css (Tailwind + CSS vars)
           |
           v
  [ src/App.jsx ]
    ├── DataProvider    (fetches /api/buses & /api/routes via api.js + localStorage)
    ├── AuthProvider    (calls /api/auth/* via api.js, stores JWT in localStorage)
    └── BookingProvider (keeps bookingDraft in state + localStorage)
           |
           v
    [ BrowserRouter ]
      ├── Public Routes        (HomePage, LoginPage, RegisterPage, Support/FAQ/Legal)
      ├── ProtectedRoute       (checks isAuthLoading -> isAuthenticated -> else /login)
      │     ├── MainLayout     (SearchResults, BoardingDropping, Passenger, Summary, MyBookings, Profile)
      │     ├── SeatSelection  (/bus/:busId/seats) & Payment (/booking/payment*)
      │     └── UserLayout     (Dashboard, Refunds, Notifications, AccountSettings)
      └── AdminLayout          (checks isAdminAuthenticated -> AdminDashboard, AdminBuses, AdminRoutes, ...)
```

---

## 3. Important Source Files Explained

### 3.1 `frontend/src/main.jsx`
- **Purpose:** Bootstraps React 18 and renders `<App />` into `#root`.
- **Imports:** `StrictMode` (warns about unsafe patterns in dev), `createRoot` (`react-dom/client`), `App`, and `./index.css`.

### 3.2 `frontend/src/App.jsx`
- **Purpose:** Combines all Context Providers, `ScrollToTop`, and React Router routes.
- **Key Helper (`ScrollToTop`):** Uses `useLocation()` (`pathname`, `hash`). If a URL has `#about`, it smoothly scrolls to `#about`; otherwise it scrolls to `(0, 0)` on route changes.
- **Route Guards:** Uses `<Route element={<ProtectedRoute />}>` so any unauthenticated user trying to search buses, view seats, book tickets, or open `/profile` is automatically redirected to `/login` with `state={{ from: location.pathname + location.search }}`.

### 3.3 `frontend/src/services/api.js`
- **Purpose:** Central Fetch API wrapper for talking to `http://localhost:5000/api` (or `import.meta.env.VITE_API_URL`).
- **Functions:**
  - `getAuthToken()`, `setAuthToken(token)`, `clearAuthToken()` — manages `sakura_auth_token` in `localStorage`.
  - `request(method, endpoint, body)` — attaches `Content-Type: application/json` and `Authorization: Bearer <token>` if logged in, catches network failures (backend offline), parses JSON, and throws readable `Error` messages when `!response.ok`.
  - `apiGet`, `apiPost`, `apiPut`, `apiDelete` — simple one-line wrappers around `request()`.

### 3.4 `frontend/src/services/storageService.js`
- **Purpose:** Safe wrapper around `window.localStorage`.
- **Exports:** `STORAGE_KEYS` dictionary and `loadFromStorage(key, fallback)`, `saveToStorage(key, value)`, `removeFromStorage(key)` wrapped in `try/catch` so invalid JSON or private-browsing quota errors never crash the app.

### 3.5 `frontend/src/context/AuthContext.jsx`
- **Purpose:** Manages customer and admin authentication against `/api/auth/*`.
- **State:** `currentUser`, `adminUser`, `isAuthLoading` (true at startup if a JWT exists), `sessionExpired`.
- **Important Functions:**
  - `normalizeBackendUser(backendUser)` — converts backend `name` / `mobile` into `fullName` / `phone` so all existing UI components work unchanged.
  - `useEffect` on mount — if a JWT exists in `localStorage`, calls `apiGet('/auth/me')` to restore either `adminUser` (`role === 'admin'`) or `currentUser`. On `401`/`404`, clears the token and sets `sessionExpired(true)`.
  - `register({ fullName, email, phone, password })` — calls `POST /api/auth/register`, then `POST /api/auth/login` to receive a JWT and sign the user in immediately.
  - `login(email, password)` / `adminLogin(email, password)` — calls `POST /api/auth/login`, stores JWT, and updates `currentUser` or `adminUser`.
  - `updateProfile(updatedFields)` — calls `PUT /api/auth/profile` with `{ name, mobile }` and updates `currentUser`.
  - `logout()` / `adminLogout()` — clears JWT and resets state.

### 3.6 `frontend/src/context/DataContext.jsx`
- **Purpose:** Central store for buses, routes, stops, schedules, bookings, notifications, and refunds.
- **Backend Integration:** On mount, `refreshBusesAndRoutes()` runs `Promise.all([apiGet('/routes'), apiGet('/buses')])` and maps backend records (`mapBackendRoute`, `mapBackendBus`) into the frontend shape (`from`, `to`, `operatorName`, `isAC`, `seatCategory`, `boardingPoints`, `droppingPoints`).
- **Admin CRUD:** `addBus`, `updateBus`, `deleteBus`, `addRoute`, `updateRoute`, `deleteRoute` are `async` functions calling `apiPost`, `apiPut`, and `apiDelete`, returning `{ success, error }` to the admin pages.

### 3.7 `frontend/src/context/BookingContext.jsx`
- **Purpose:** Holds the user's in-progress `bookingDraft` across multi-page checkout and persists it in `localStorage` (`sakura_booking_draft`).
- **Constants & Functions:**
  - `MAX_SEATS_PER_BOOKING = 6`
  - `setSearchCriteria(from, to, journeyDate)` — saves search inputs.
  - `selectBusForBooking(bus, journeyDate, routeFrom, routeTo)` — sets the chosen bus and resets seats/boarding if the bus or date changed.
  - `toggleSeat(seat)` / `setSelectedSeatsList(seats)` — adds/removes seats up to 6.
  - `setBoardingAndDropping(boardingPoint, droppingPoint)` — stores Phase 2 selections.
  - `savePassengerDetails(passengers, contactInfo)` — stores Phase 3 passenger list & contact details.
  - `baseFare`, `discountAmount`, `serviceFee`, `totalFare` — computed directly from `bookingDraft.selectedSeats` and `promoCode`.

### 3.8 `frontend/src/components/home/LocationDropdown.jsx`
- **Purpose:** Reusable searchable dropdown for **From City or Stop** and **To City or Stop**.
- **Hooks Used:** `useState` (`isOpen`, `searchQuery`), `useRef` (`containerRef`, `searchInputRef`), `useEffect` (closes on outside `mousedown` or `Escape` key, and auto-focuses the search box when opened).

### 3.9 `frontend/src/components/common/ProtectedRoute.jsx` & `layouts/AdminLayout.jsx`
- **`ProtectedRoute.jsx`:** Waits for `isAuthLoading`; if `!isAuthenticated`, returns `<Navigate to={ROUTES.LOGIN} state={{ from: location.pathname + location.search, sessionMessage }} replace />`.
- **`AdminLayout.jsx`:** Waits for `isAuthLoading`; if `!isAdminAuthenticated`, redirects to `/login`. Renders the sticky top bar, sidebar navigation (`ADMIN_NAV_ITEMS`), and mobile drawer.

---

## 4. React Concepts Actually Used in This Project

*(Only concepts verified in the source code are listed; `useReducer` and `useCallback` are intentionally NOT used.)*

| Concept | Simple Definition | Where Used in Sakura Travels |
|---|---|---|
| **Components & JSX** | Reusable UI functions returning HTML-like JSX | Every file in `src/pages/`, `src/components/`, `src/layouts/` |
| **Props** | Inputs passed from parent to child component | `LocationDropdown` (`label`, `value`, `options`, `onSelect`, `onClear` in `HomePage.jsx` lines 203–250) |
| **useState** | Stores component state that triggers re-render on change | `LoginPage.jsx` (`email`, `password`, `showPassword`), `RegisterPage.jsx`, `SeatSelectionPage.jsx` |
| **useEffect** | Runs side effects (API calls, `localStorage` sync, event listeners) | `AuthContext.jsx` (restore JWT session), `DataContext.jsx` (fetch buses/routes), `LocationDropdown.jsx` (outside-click listener) |
| **useContext** | Reads shared Context values without prop drilling | `useAuth()`, `useData()`, `useBooking()` hooks in `AuthContext.jsx`, `DataContext.jsx`, `BookingContext.jsx` |
| **useRef** | Holds mutable DOM references without causing re-renders | `LocationDropdown.jsx` (`containerRef`, `searchInputRef`), `Navbar.jsx` |
| **useMemo** | Caches expensive derived arrays/calculations between renders | `SearchResultsPage.jsx` (line 183, `routeBuses` filtering/mapping) |
| **useNavigate** | Programmatically navigates to another route | `HomePage.jsx` (search submit), `LoginPage.jsx` (after login), `SeatSelectionPage.jsx` (Continue button) |
| **useParams** | Reads URL parameters like `:busId` or `:bookingId` | `SeatSelectionPage.jsx` (`const { busId } = useParams()`), `BookingDetailsPage.jsx` |
| **useLocation** | Reads current URL `pathname`, `search`, `hash`, and `state` | `ProtectedRoute.jsx`, `LoginPage.jsx` (`location.state.from`), `Footer.jsx`, `App.jsx` (`ScrollToTop`) |
| **Conditional Rendering** | Renders UI only when a condition is true (`&&` or `? :`) | `MainLayout.jsx` (`{!hideFooter && <Footer />}`), `SeatSelectionPage.jsx` (Sleeper vs Seater layout) |
| **List Rendering** | Uses `.map()` with a `key` prop to render arrays of elements | `Navbar.jsx` (`NAV_ITEMS.map`), `SeatSelectionPage.jsx` (`rows.map`), `AdminBusesPage.jsx` (`displayedBuses.map`) |

---

## 5. JavaScript Concepts Used (With Project Examples)

- **`const` & `let`:** `const` for values that aren't reassigned (`const cleanEmail = email.trim()` in `LoginPage.jsx`), `let` for mutable flags (`let isValid = true` in `LoginPage.jsx` line 39).
- **Normal Named Functions & Arrow Functions:** Components and handlers use named functions (`function handleSubmit(event)`) for beginner readability; short callbacks use `function (...)` or arrow functions.
- **Objects & Destructuring:** `const { login, adminLogin } = useAuth()` (`LoginPage.jsx` line 21), `const { busId } = useParams()` (`SeatSelectionPage.jsx` line 27).
- **Spread Operator (`...`):** Updates state immutably (`{ ...prev, searchFrom: from }` in `BookingContext.jsx` line 48).
- **Template Literals:** Builds URLs and messages (`` `${API_BASE_URL}${endpoint}` `` in `api.js` line 34).
- **Array Methods:**
  - `.map()` — transforms backend buses/routes (`DataContext.jsx` line 154) and renders lists.
  - `.filter()` — filters buses by route/AC/type/price (`SearchResultsPage.jsx`) and removes deleted items (`DataContext.jsx` line 292).
  - `.find()` — locates a bus by `id` (`DataContext.jsx` line 229) or a user by `email`.
  - `.findIndex()` — checks if a seat is already selected (`BookingContext.jsx` line 96).
  - `.forEach()` — builds dropdown stop options (`HomePage.jsx`) and calculates dashboard counts (`AdminDashboardPage.jsx`).
  - `.includes()` — checks if a seat code is in `bookedSeats` or `ladiesSeats` (`SeatSelectionPage.jsx`).
  - `.reduce()` — calculates `baseFare` from `selectedSeats` (`BookingContext.jsx` line 198).
- **`async` / `await` & `try` / `catch`:** Used in `api.js`, `AuthContext.jsx`, `DataContext.jsx`, `LoginPage.jsx`, `RegisterPage.jsx`, `AdminBusesPage.jsx`, and `AdminRoutesPage.jsx` for asynchronous HTTP requests and error handling.

---

## 6. Page-by-Page Summary

### Customer Pages
- **`HomePage.jsx` (`/`):** Hero search card with `LocationDropdown` (populated from backend `routes`), quick date buttons, Popular Routes, How It Works, Top 5 Offers, About section (`#about`), and FAQs. Submitting search navigates to `/search` (which requires login via `ProtectedRoute`).
- **`LoginPage.jsx` (`/login`):** Unified customer + admin login (`admin@gmail.com` calls `adminLogin`, others call `login`). Stores remembered email if checked and redirects to `location.state.from` or `/` (or `/admin` for admin).
- **`RegisterPage.jsx` (`/register`):** Validates name, email, 10-digit mobile, 8+ char password, and confirm password; calls `register()` (`POST /api/auth/register` + auto-login) and redirects to `/`.
- **`SearchResultsPage.jsx` (`/search`):** Reads `buses` from `DataContext`, filters by `from`/`to` city, AC/Non-AC, Sleeper/Seater, departure/arrival time, price, and sorts results. Clicking **View Seats** calls `selectBusForBooking()` and navigates to `/bus/:busId/seats`.
- **`SeatSelectionPage.jsx` (`/bus/:busId/seats`):** Renders interactive Sleeper (Upper/Lower 2+1) or Seater (2+2) layout, enforces max 6 seats (`MAX_SEATS_PER_BOOKING`), calculates dynamic seat prices, and continues to `/booking/boarding-dropping`.
- **`BoardingDroppingPage.jsx` (`/booking/boarding-dropping`):** Radio-style selection of one boarding point and one dropping point from the selected bus; continues to `/booking/passengers`.
- **`PassengerDetailsPage.jsx` (`/booking/passengers`):** Generates one form (Name, Age, Gender) per selected seat + Contact Mobile & Email, validates all fields, saves via `savePassengerDetails()`, and continues to `/booking/summary`.
- **`BookingSummaryPage.jsx` (`/booking/summary`):** Shows full journey, boarding/dropping, seat, passenger, coupon, and fare breakdown, plus Terms checkbox; confirms booking into `DataContext`/`localStorage` and navigates to `/booking/confirmation`.
- **`BookingConfirmationPage.jsx` (`/booking/confirmation`):** Displays booking ID, seats, passengers, and links to My Bookings or Home.
- **`MyBookingsPage.jsx` (`/my-bookings`):** Lists the user's bookings with status filters (`All`, `Confirmed`, `Cancelled`, `Completed`), search by Booking ID, View Details modal, and Cancel Booking confirmation popup.
- **`ProfilePage.jsx` (`/profile`) & `AccountSettingsPage.jsx` (`/settings`):** Displays and updates user name & mobile via `PUT /api/auth/profile`.
- **`OffersPage.jsx` (`/offers`):** Displays promo offers and lets users apply a coupon code into `BookingContext`.
- **`HelpSupportPage.jsx` (`/help`), `ContactPage.jsx` (`/contact`), `FaqPage.jsx` (`/faq`), `SupportPage.jsx` (`/support/:topic`):** Static/demo support contact info, FAQs, and complaint form.
- **`UserDashboardPage.jsx` (`/dashboard`), `RefundStatusPage.jsx` (`/refunds`), `NotificationsPage.jsx` (`/notifications`), `BookingDetailsPage.jsx`, `DigitalTicketPage.jsx`, `BookingCancellationPage.jsx`, `Payment*.jsx`, `ForgotPasswordPage.jsx`, `ResetPasswordPage.jsx`, `PrivacyPolicyPage.jsx`, `TermsConditionsPage.jsx`, `NotFoundPage.jsx`:** Supporting customer dashboard, payment flow, and legal/error screens.
- *(Note: `ReviewsPage.jsx` and `AdminLoginPage.jsx` still exist as files in `src/pages/` / `src/pages/admin/`, but `/reviews` was removed from `App.jsx` & `Navbar.jsx`, and `/admin/login` redirects to `/login`.)*

### Admin Pages (`src/pages/admin/`, guarded by `AdminLayout`)
- **`AdminDashboardPage.jsx` (`/admin`):** Summary stat cards (users, buses, routes, bookings, revenue) and recent activity.
- **`AdminBusesPage.jsx` (`/admin/buses`):** Connected to `GET/POST/PUT/DELETE /api/buses` via `DataContext` (add, edit, toggle active/inactive, delete).
- **`AdminRoutesPage.jsx` (`/admin/routes`):** Connected to `GET/POST/PUT/DELETE /api/routes` via `DataContext`.
- **`AdminBookingsPage.jsx`, `AdminUsersPage.jsx`, `AdminReviewsPage.jsx`, `AdminComplaintsPage.jsx`, `AdminOffersPage.jsx`, `AdminSchedulesPage.jsx`, `AdminStopsPage.jsx`, `AdminReportsPage.jsx`, `AdminSettingsPage.jsx`:** Frontend-managed admin screens using `DataContext` / `localStorage`.

---

## 7. Complete User Workflows (Code Trace)

1. **Registration & Login:** `RegisterPage` (`handleSubmit`) → `AuthContext.register()` → `apiPost('/auth/register')` + `apiPost('/auth/login')` → `setAuthToken()` → `setCurrentUser()` → `navigate('/')`. On page refresh, `AuthContext` `useEffect` reads token → `apiGet('/auth/me')` → restores session before `ProtectedRoute` renders.
2. **Bus Search:** `HomePage` (`handleSearchSubmit`) → `BookingContext.setSearchCriteria(fromCity, toCity, journeyDate)` → `navigate('/search')` → `ProtectedRoute` verifies login → `SearchResultsPage` filters `DataContext.buses` inside `useMemo`.
3. **Seat Selection:** `SearchResultsPage` (**View Seats**) → `selectBusForBooking()` → `/bus/:busId/seats` → `SeatSelectionPage` (`handleSeatClick`) updates selected seats (max 6) → `setSelectedSeatsList()` → `/booking/boarding-dropping`.
4. **Booking:** `BoardingDroppingPage` (`setBoardingAndDropping`) → `PassengerDetailsPage` (`savePassengerDetails`) → `BookingSummaryPage` (`addBooking` + `completeBooking`) → `BookingConfirmationPage`.
5. **My Bookings:** `MyBookingsPage` filters `DataContext.bookings` by `currentUser`, supports search & status filter, and calls `cancelBooking(id)` to mark `Cancelled` and release seats.
6. **Admin Dashboard:** Login via `LoginPage` (`admin@gmail.com`) → `AuthContext.adminLogin()` (`POST /api/auth/login` checking `role === 'admin'`) → `navigate('/admin')` → `AdminLayout` renders sidebar + `AdminBusesPage` / `AdminRoutesPage` calling backend CRUD APIs with JWT `Bearer` header.

---

## 8. Styling & Tailwind CSS

- **Theme Configuration (`tailwind.config.js` & `index.css`):** Uses a CarGarage-inspired warm palette mapped to Sakura token names:
  - Primary Accent / Buttons: `#E65313` (`primary-pink`, `sakura-btn`), Hover: `#C8430B` (`pink-hover`)
  - Page Background: `#F8F5F0` (`background-pink`) / `#FFFFFF` (`surface`)
  - Section Background: `#FAFAF8` (`section-pink`)
  - Primary Text: `#202020` (`main-text`), Secondary Text: `#667085` (`secondary-text`), Border: `#E2D8CE` (`border-pink`)
- **Layout & Responsiveness:** Uses Flexbox (`flex items-center justify-between`), CSS Grid (`grid-cols-1 md:grid-cols-12`, `grid-cols-1 lg:grid-cols-3`), Tailwind responsive prefixes (`sm:`, `md:`, `lg:`), consistent `10px`/`12px` rounded corners, and smooth CSS hover transitions (`transition-colors duration-200`).

---

## 9. 42 Team Lead Interview Questions & Answers

### React & Architecture
1. **How does your React app start?**
   `index.html` loads `src/main.jsx`, which calls `createRoot(document.getElementById('root')).render(<App />)`.
2. **Why does `App.jsx` wrap everything in `DataProvider`, `AuthProvider`, and `BookingProvider`?**
   So any page (Home, Search, Seat Selection, My Bookings, Admin) can read shared data without passing props down 5–6 levels (avoiding prop drilling).
3. **Why did you create `contextInstances.js` separately?**
   To keep `createContext()` calls in one clean file and avoid circular/HMR issues when exporting provider components from `.jsx` files.
4. **How does `ProtectedRoute.jsx` prevent unauthorized access?**
   It checks `isAuthLoading` first; once loaded, if `!isAuthenticated`, it returns `<Navigate to="/login" state={{ from: location.pathname + location.search }} replace />`.
5. **Why did you add `isAuthLoading` in `AuthContext.jsx`?**
   Without `isAuthLoading`, refreshing a protected page would briefly see `currentUser === null` and redirect to `/login` before `GET /api/auth/me` finishes.
6. **How do you return a user to their search page after logging in?**
   `ProtectedRoute` passes `state={{ from: location.pathname + location.search }}`, and `LoginPage` navigates to `location.state.from || ROUTES.HOME` after login.
7. **Why do you use `BrowserRouter` and `ROUTES` constants?**
   `BrowserRouter` enables clean URLs without `#`, and `constants/routes.js` avoids hardcoded route typos across 30+ pages.
8. **How does `MainLayout.jsx` hide the footer on Login and Register pages?**
   It checks `location.pathname === ROUTES.LOGIN || location.pathname === ROUTES.REGISTER` and conditionally renders `{!hideFooter && <Footer />}`.
9. **What is the difference between `MainLayout`, `UserLayout`, and `AdminLayout`?**
   `MainLayout` has the public Navbar + Footer; `UserLayout` wraps customer account pages; `AdminLayout` guards `isAdminAuthenticated` and renders the Admin sidebar + mobile drawer.
10. **Why did you not use Redux or `useReducer`?**
    Our state fits cleanly into three focused Contexts (`AuthContext`, `DataContext`, `BookingContext`) using simple `useState` hooks, keeping the code beginner-friendly.

### Contexts & State Management
11. **What is stored in `BookingContext` vs `DataContext`?**
    `BookingContext` stores the temporary in-progress `bookingDraft` (bus, seats, boarding/dropping, passengers, promoCode); `DataContext` stores shared inventory and records (`buses`, `routes`, `bookings`, `notifications`).
12. **Why does `BookingContext` save `bookingDraft` to `localStorage`?**
    So if the user refreshes during Seat Selection or Passenger Details, they don't lose their selected bus and seats.
13. **What happens in `selectBusForBooking` (`BookingContext.jsx` line 55) if the user picks a different bus?**
    It compares `prev.selectedBusId === bus.id && prev.journeyDate === targetDate`; if different, it resets `selectedSeats`, `boardingPoint`, `droppingPoint`, and `passengers` to empty.
14. **How does `toggleSeat` enforce the 6-seat limit?**
    It checks `if (existingIndex === -1 && bookingDraft.selectedSeats.length >= MAX_SEATS_PER_BOOKING)` and returns `{ ok: false, reason: 'limit' }`.
15. **How are `baseFare`, `discountAmount`, `serviceFee`, and `totalFare` calculated?**
    `baseFare` sums `seat.price` with `.reduce()`, `discountAmount` applies 10% for `SAKURA10`, `serviceFee` is 5%, and `totalFare = Math.max(0, baseFare - discountAmount + serviceFee)`.
16. **How does `AuthContext` restore a session on refresh without storing passwords?**
    It reads only the JWT (`sakura_auth_token`) from `localStorage` and calls `GET /api/auth/me` with `Authorization: Bearer <token>`.
17. **What happens if `GET /api/auth/me` returns 401?**
    `AuthContext` calls `clearAuthToken()`, clears `currentUser` and `adminUser`, and sets `sessionExpired(true)` so `LoginPage` shows a session-expired message.
18. **How does `normalizeBackendUser` in `AuthContext.jsx` help compatibility?**
    The backend returns `name` and `mobile`, while the UI expects `fullName` and `phone`. `normalizeBackendUser` maps both so no UI pages break.
19. **How does `DataContext.jsx` fetch buses and routes?**
    `refreshBusesAndRoutes()` runs `Promise.all([apiGet('/routes'), apiGet('/buses')])` on mount inside `useEffect` and maps them with `mapBackendRoute` and `mapBackendBus`.
20. **Why does `mapBackendBus` join each bus with `rawRoutes`?**
    Backend bus records store `routeId`, whereas `SearchResultsPage` filters by `bus.from` and `bus.to`. Joining with `rawRoutes` populates `from`, `to`, `boardingPoints`, and `droppingPoints`.

### API & Services
21. **What does `services/api.js` do?**
    It wraps `fetch()` with the base URL (`VITE_API_URL || 'http://localhost:5000/api'`), attaches the JWT `Bearer` header automatically, parses JSON, and throws readable HTTP or network errors.
22. **How do you distinguish a network error from a backend validation error in `api.js`?**
    If `fetch()` itself throws (server down), `api.js` throws `"Unable to connect to the server..."`; if `response.ok` is false, it throws `data.message` from the backend JSON.
23. **Why does `storageService.js` wrap `localStorage` in `try/catch`?**
    So corrupted JSON or restricted browser storage never crashes the React render tree.
24. **Which features talk to the backend right now vs `localStorage`?**
    Auth (`/api/auth/*`), Buses (`/api/buses/*`), and Routes (`/api/routes/*`) talk to the Express backend; booking checkout, `MyBookingsPage`, schedules, stops, and offers still use `DataContext`/`localStorage`.

### Components, Hooks & JavaScript
25. **Why does `LocationDropdown.jsx` use `useRef`?**
    `containerRef` detects clicks outside the dropdown to close it, and `searchInputRef` focuses the search input automatically when the dropdown opens.
26. **Why does `LocationDropdown.jsx` clean up its `mousedown` and `keydown` listeners?**
    The `return function () { ... }` inside `useEffect` removes event listeners on unmount to prevent memory leaks.
27. **Where is `useMemo` used and why?**
    In `SearchResultsPage.jsx` (`routeBuses`) to avoid re-filtering and re-mapping the entire bus list on every unrelated state change (like opening a modal).
28. **How does `SearchResultsPage.jsx` match cities when the user selects a stop like `'Coimbatore — Gandhipuram Terminal'`?**
    `normalizeCityName()` strips everything after `—` and lowercases it (`'coimbatore'`), matching `bus.from` and `bus.to` by city name.
29. **How does `SeatSelectionPage.jsx` decide whether to show Sleeper or Seater layout?**
    `getLayoutCategory(bus)` checks `bus.seatCategory` or whether `bus.busType` includes `'seater'` or `'semi-sleeper'`.
30. **Why do `.map()` calls always include a `key` prop?**
    React uses `key` (such as `bus.id` or `seatCode`) to track which list items changed, were added, or were removed efficiently.
31. **How do you prevent mutating React state directly when adding a bus or seat?**
    Using the spread operator (`[data.bus, ...prev]`, `[...prev.selectedSeats, seat]`) or `.filter()` / `.map()` to create a new array.
32. **What is the difference between `==` and `===` in your code?**
    We always use strict equality `===` so JavaScript compares both value and type without unexpected type coercion.

### Specific Function & Line Explanations (TL Review)
33. **What does `ScrollToTop` in `App.jsx` do?**
    On every route change (`pathname`), it scrolls the window to `(0, 0)`, unless there is a `hash` like `#about`, in which case it scrolls smoothly to that element.
34. **What does `handleSwap` in `HomePage.jsx` do?**
    It swaps `fromCity` and `toCity` using a temporary variable `temp` and clears any validation `errorMessage`.
35. **What does `LoginPage.jsx` line 54 (`lowerEmail === 'admin@gmail.com'`) do?**
    It lets administrators log in from the same `/login` page by routing `admin@gmail.com` to `adminLogin()` (which verifies `role === 'admin'` via backend) and redirecting to `/admin`.
36. **What does `createSafeUser` / `normalizeBackendUser` do?**
    Ensures user objects in React state have consistent `fullName`, `phone`, `email`, and `role` fields without ever containing a password.
37. **What happens when an admin clicks Delete on `AdminBusesPage.jsx`?**
    First it opens a confirmation modal (`setDeleteTarget(bus)`); on confirm, `handleConfirmDelete` awaits `deleteBus(deleteTarget.id)` (`DELETE /api/buses/:id`) and shows a toast message.
38. **Why does `AdminBusesPage.jsx` slice `filteredBuses.slice(0, 60)`?**
    To keep table rendering fast while still letting the search input filter across the full `buses` array.

### Styling & Workflows
39. **How is the colour theme centralized?**
    In `tailwind.config.js` and CSS variables in `src/index.css` (`#E65313` primary, `#C8430B` hover, `#F8F5F0` background, `#202020` main text, `#E2D8CE` borders).
40. **How do you make the Seater Layout responsive and aligned?**
    In `SeatSelectionPage.jsx`, both the `Window / Aisle / Window` header and each seat row share the same 5-column CSS Grid (`grid-cols-[1fr_1fr_28px_1fr_1fr]`).
41. **How does the Navbar adapt to mobile screens?**
    Desktop links (`hidden md:flex`) collapse into a hamburger toggle button on small screens (`md:hidden`) that opens `isMobileMenuOpen`.
42. **What happens if a user tries to book without logging in?**
    `App.jsx` wraps `/search`, `/bus/:busId/seats`, `/booking/*`, `/my-bookings`, and `/profile` in `<ProtectedRoute />`, which automatically redirects them to `/login`.
