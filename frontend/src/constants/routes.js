// Centralized route paths across all 39 Stitch screens
export const ROUTES = {
  // Public & Search
  HOME: '/',
  SEARCH: '/search',
  SEAT_SELECTION: '/bus/:busId/seats',
  BUS_DETAILS: '/bus/:busId',

  // Booking & Payment Flow
  BOARDING_DROPPING: '/booking/boarding-dropping',
  PASSENGER_DETAILS: '/booking/passengers',
  BOOKING_SUMMARY: '/booking/summary',
  PAYMENT: '/booking/payment',
  PAYMENT_PROCESSING: '/booking/payment/processing',
  PAYMENT_SUCCESS: '/booking/payment/success',
  PAYMENT_FAILED: '/booking/payment/failed',
  RETRY_PAYMENT: '/booking/payment/retry',
  BOOKING_CONFIRMATION: '/booking/confirmation',

  // Customer Authentication
  LOGIN: '/login',
  REGISTER: '/register',
  FORGOT_PASSWORD: '/forgot-password',
  RESET_PASSWORD: '/reset-password',

  // Informational & Support
  OFFERS: '/offers',
  CONTACT: '/contact',
  FAQ: '/faq',
  HELP_SUPPORT: '/help',
  SUPPORT: '/support/:topic',
  PRIVACY_POLICY: '/privacy-policy',
  TERMS_CONDITIONS: '/terms',

  // Customer Dashboard & Post-Booking
  USER_DASHBOARD: '/dashboard',
  MY_BOOKINGS: '/my-bookings',
  BOOKING_DETAILS: '/my-bookings/:bookingId',
  DIGITAL_TICKET: '/my-bookings/:bookingId/ticket',
  BOOKING_CANCELLATION: '/my-bookings/:bookingId/cancel',
  REFUND_STATUS: '/refunds',
  NOTIFICATIONS: '/notifications',
  ACCOUNT_SETTINGS: '/account-settings',
  PROFILE: '/profile',
};

export function getBusDetailsPath(busId) {
  return `/bus/${busId}`;
}

export function getSeatSelectionPath(busId) {
  return `/bus/${busId}/seats`;
}

export function getBookingDetailsPath(bookingId) {
  return `/my-bookings/${bookingId}`;
}

export function getDigitalTicketPath(bookingId) {
  return `/my-bookings/${bookingId}/ticket`;
}

export function getBookingCancelPath(bookingId) {
  return `/my-bookings/${bookingId}/cancel`;
}
