import { useEffect } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { ROUTES } from './constants/routes';
import { AuthProvider } from './context/AuthContext';
import { BookingProvider } from './context/BookingContext';
import { DataProvider } from './context/DataContext';
import MainLayout from './layouts/MainLayout';
import UserLayout from './layouts/UserLayout';
import ProtectedRoute from './components/common/ProtectedRoute';
import AccountSettingsPage from './pages/AccountSettingsPage';
import BoardingDroppingPage from './pages/BoardingDroppingPage';
import BookingCancellationPage from './pages/BookingCancellationPage';
import BookingConfirmationPage from './pages/BookingConfirmationPage';
import BookingDetailsPage from './pages/BookingDetailsPage';
import BookingSummaryPage from './pages/BookingSummaryPage';
import ContactPage from './pages/ContactPage';
import DigitalTicketPage from './pages/DigitalTicketPage';
import FaqPage from './pages/FaqPage';
import ForgotPasswordPage from './pages/ForgotPasswordPage';
import HelpSupportPage from './pages/HelpSupportPage';
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import MyBookingsPage from './pages/MyBookingsPage';
import NotFoundPage from './pages/NotFoundPage';
import NotificationsPage from './pages/NotificationsPage';
import OffersPage from './pages/OffersPage';
import PassengerDetailsPage from './pages/PassengerDetailsPage';
import PaymentFailedPage from './pages/PaymentFailedPage';
import PaymentPage from './pages/PaymentPage';
import PaymentProcessingPage from './pages/PaymentProcessingPage';
import PaymentSuccessfulPage from './pages/PaymentSuccessfulPage';
import PrivacyPolicyPage from './pages/PrivacyPolicyPage';
import ProfilePage from './pages/ProfilePage';
import RefundStatusPage from './pages/RefundStatusPage';
import RegisterPage from './pages/RegisterPage';
import ResetPasswordPage from './pages/ResetPasswordPage';
import RetryPaymentPage from './pages/RetryPaymentPage';
import SearchResultsPage from './pages/SearchResultsPage';
import SeatSelectionPage from './pages/SeatSelectionPage';
import SupportPage from './pages/SupportPage';
import TermsConditionsPage from './pages/TermsConditionsPage';
import UserDashboardPage from './pages/UserDashboardPage';

function ScrollToTop() {
  const { pathname, hash } = useLocation();

  useEffect(
    function () {
      if (hash) {
        const target = document.getElementById(hash.replace('#', ''));
        if (target) {
          target.scrollIntoView({ behavior: 'smooth' });
        }
        return;
      }

      window.scrollTo(0, 0);
    },
    [pathname, hash]
  );

  return null;
}

function App() {
  return (
    <DataProvider>
      <AuthProvider>
        <BookingProvider>
          <BrowserRouter>
            <ScrollToTop />
            <Routes>
              {/* Standalone Auth Routes */}
              <Route path={ROUTES.FORGOT_PASSWORD} element={<ForgotPasswordPage />} />
              <Route path={ROUTES.RESET_PASSWORD} element={<ResetPasswordPage />} />

              {/* Task-Flow Booking & Payment Routes (Login Required) */}
              <Route element={<ProtectedRoute />}>
                <Route path={ROUTES.BUS_DETAILS} element={<SeatSelectionPage />} />
                <Route path={ROUTES.SEAT_SELECTION} element={<SeatSelectionPage />} />
                <Route path={ROUTES.PAYMENT} element={<PaymentPage />} />
                <Route
                  path={ROUTES.PAYMENT_PROCESSING}
                  element={<PaymentProcessingPage />}
                />
                <Route
                  path={ROUTES.PAYMENT_SUCCESS}
                  element={<PaymentSuccessfulPage />}
                />
                <Route path={ROUTES.PAYMENT_FAILED} element={<PaymentFailedPage />} />
                <Route path={ROUTES.RETRY_PAYMENT} element={<RetryPaymentPage />} />
              </Route>

              {/* Public & Protected MainLayout Routes */}
              <Route element={<MainLayout />}>
                <Route path={ROUTES.HOME} element={<HomePage />} />
                <Route path={ROUTES.LOGIN} element={<LoginPage />} />
                <Route path={ROUTES.REGISTER} element={<RegisterPage />} />
                <Route path={ROUTES.CONTACT} element={<ContactPage />} />
                <Route path={ROUTES.FAQ} element={<FaqPage />} />
                <Route path={ROUTES.HELP_SUPPORT} element={<HelpSupportPage />} />
                <Route path={ROUTES.SUPPORT} element={<SupportPage />} />
                <Route path={ROUTES.PRIVACY_POLICY} element={<PrivacyPolicyPage />} />
                <Route
                  path={ROUTES.TERMS_CONDITIONS}
                  element={<TermsConditionsPage />}
                />

                {/* Bus Booking, Tracking & Account Routes (Login Required) */}
                <Route element={<ProtectedRoute />}>
                  <Route path={ROUTES.SEARCH} element={<SearchResultsPage />} />
                  <Route
                    path={ROUTES.BOARDING_DROPPING}
                    element={<BoardingDroppingPage />}
                  />
                  <Route
                    path={ROUTES.PASSENGER_DETAILS}
                    element={<PassengerDetailsPage />}
                  />
                  <Route
                    path={ROUTES.BOOKING_SUMMARY}
                    element={<BookingSummaryPage />}
                  />
                  <Route
                    path={ROUTES.BOOKING_CONFIRMATION}
                    element={<BookingConfirmationPage />}
                  />
                  <Route path={ROUTES.MY_BOOKINGS} element={<MyBookingsPage />} />
                  <Route path={ROUTES.OFFERS} element={<OffersPage />} />
                  <Route path={ROUTES.PROFILE} element={<ProfilePage />} />
                </Route>

                <Route path="*" element={<NotFoundPage />} />
              </Route>

              {/* Customer Dashboard Routes */}
              <Route element={<ProtectedRoute />}>
                <Route element={<UserLayout />}>
                  <Route
                    path={ROUTES.USER_DASHBOARD}
                    element={<UserDashboardPage />}
                  />
                  <Route path={ROUTES.REFUND_STATUS} element={<RefundStatusPage />} />
                  <Route path={ROUTES.NOTIFICATIONS} element={<NotificationsPage />} />
                  <Route
                    path={ROUTES.ACCOUNT_SETTINGS}
                    element={<AccountSettingsPage />}
                  />
                </Route>

                {/* Task-Flow Ticket & Cancellation Screens */}
                <Route
                  path={ROUTES.BOOKING_DETAILS}
                  element={<BookingDetailsPage />}
                />
                <Route
                  path={ROUTES.DIGITAL_TICKET}
                  element={<DigitalTicketPage />}
                />
                <Route
                  path={ROUTES.BOOKING_CANCELLATION}
                  element={<BookingCancellationPage />}
                />
              </Route>
            </Routes>
          </BrowserRouter>
        </BookingProvider>
      </AuthProvider>
    </DataProvider>
  );
}

export default App;
