
import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import StatusBadge from '../components/common/StatusBadge';
import {
  ROUTES,
  getBookingCancelPath,
  getDigitalTicketPath,
} from '../constants/routes';
import { useData } from '../context/DataContext';

function BookingDetailsPage() {
  const { bookingId } = useParams();
  const { bookings } = useData();
  const [toastMsg, setToastMsg] = useState('');

  const booking =
    bookings.find(function (b) {
      return b.id === bookingId;
    }) || bookings[0];

  if (!booking) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background-pink p-6">
        <div className="bg-surface rounded-lg border border-border-pink p-8 text-center flex flex-col gap-3">
          <h1 className="font-headline text-headline-md text-dark-rose">
            Booking not found
          </h1>
          <Link
            to={ROUTES.MY_BOOKINGS}
            className="px-5 py-2.5 rounded-DEFAULT bg-sakura-btn text-on-sakura-btn font-label text-label-lg"
          >
            Back to My Bookings
          </Link>
        </div>
      </div>
    );
  }

  const isCancellable =
    booking.status === 'Confirmed' ||
    booking.status === 'Upcoming' ||
    booking.status === 'Pending';

  return (
    <div className="min-h-screen flex flex-col bg-background-pink text-main-text font-body">
      {/* Contextual Top Header */}
      <header className="sticky top-0 z-40 bg-surface text-main-text border-b border-border-pink shadow-sm no-print">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <Link
              to={ROUTES.MY_BOOKINGS}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-DEFAULT bg-light-pink hover:bg-soft-pink font-label text-label-lg text-main-text"
            >
              <span className="material-symbols-outlined text-title-md">
                arrow_back
              </span>
              <span>My Bookings</span>
            </Link>
            <h1 className="font-title text-title-md text-main-text hidden sm:block">
              Booking Details
            </h1>
          </div>

          <div className="flex items-center gap-4">
            <Link
              to={ROUTES.REFUND_STATUS}
              className="font-label text-label-lg text-secondary-text hover:text-deep-sakura-pink"
            >
              Refund Status
            </Link>
            <Link
              to={ROUTES.NOTIFICATIONS}
              className="font-label text-label-lg text-secondary-text hover:text-deep-sakura-pink hidden sm:inline"
            >
              Notifications
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col gap-6">
        {toastMsg && (
          <div
            role="status"
            className="flex items-center justify-between gap-2.5 px-4 py-3 rounded-DEFAULT bg-success-soft text-on-success-soft font-label text-label-lg no-print"
          >
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined">check_circle</span>
              <span>{toastMsg}</span>
            </div>
            <button
              type="button"
              onClick={function () {
                setToastMsg('');
              }}
              className="font-label text-label-sm underline"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Ticket Summary Card */}
        <article className="bg-surface rounded-lg border border-border-pink shadow-sm overflow-hidden">
          <header className="bg-soft-pink text-main-text border-b border-border-pink px-6 py-5 flex flex-wrap items-center justify-between gap-4">
            <div>
              <span className="font-label text-label-sm text-secondary-text">
                Booking Reference
              </span>
              <p className="font-mono text-headline-md text-deep-pink tabular-nums">
                {booking.id}
              </p>
            </div>
            <StatusBadge status={booking.status} />
          </header>

          <div className="p-6 flex flex-col gap-6">
            {/* Route & Points */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pb-6 border-b border-border-pink">
              <div>
                <span className="font-label text-label-sm text-secondary-text">
                  Boarding Point
                </span>
                <p className="font-title text-title-md text-dark-rose mt-1">
                  {booking.boardingPoint || booking.from}
                </p>
                <p className="font-label text-label-lg text-main-text tabular-nums mt-1">
                  {booking.journeyDate} • {booking.departureTime}
                </p>
              </div>

              <div className="md:text-center flex flex-col justify-center gap-1">
                <span className="font-label text-label-lg text-dark-rose">
                  {booking.operatorName}
                </span>
                <span className="font-body text-body-md text-secondary-text">
                  {booking.busType}
                </span>
                <span className="font-mono text-mono-md text-secondary-text">
                  Service {booking.busNumber || booking.busId}
                </span>
              </div>

              <div className="md:text-right">
                <span className="font-label text-label-sm text-secondary-text">
                  Dropping Point
                </span>
                <p className="font-title text-title-md text-dark-rose mt-1">
                  {booking.droppingPoint || booking.to}
                </p>
                <p className="font-label text-label-lg text-main-text tabular-nums mt-1">
                  {booking.journeyDate} • {booking.arrivalTime}
                </p>
              </div>
            </div>

            {/* Passenger & Payment Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-background-pink rounded-lg border border-border-pink p-5 flex flex-col gap-3">
                <h2 className="font-title text-title-md text-dark-rose">
                  Passenger Information
                </h2>
                {(booking.passengers || []).map(function (pax, idx) {
                  return (
                    <div
                      key={`${pax.seatNumber}-${idx}`}
                      className="flex items-center justify-between py-2 border-b border-border-pink"
                    >
                      <div>
                        <p className="font-label text-label-lg text-main-text">
                          {pax.fullName}
                        </p>
                        <p className="font-label text-label-sm text-secondary-text">
                          {pax.age} yrs • {pax.gender}
                        </p>
                      </div>
                      <span className="px-2.5 py-1 rounded bg-soft-pink text-on-soft-pink font-mono text-mono-md">
                        Seat {pax.seatNumber}
                      </span>
                    </div>
                  );
                })}
                <p className="font-body text-body-md text-secondary-text">
                  Contact: {booking.contactPhone} • {booking.contactEmail}
                </p>
              </div>

              <div className="bg-background-pink rounded-lg border border-border-pink p-5 flex flex-col gap-3">
                <h2 className="font-title text-title-md text-dark-rose">
                  Payment Summary
                </h2>
                <div className="flex justify-between text-body-md">
                  <span className="text-secondary-text">Base Ticket Fare</span>
                  <span className="tabular-nums">
                    ₹{Number(booking.baseFare || 0).toLocaleString('en-IN')}
                  </span>
                </div>
                <div className="flex justify-between text-body-md">
                  <span className="text-secondary-text">
                    GST &amp; Convenience Fee
                  </span>
                  <span className="tabular-nums">
                    ₹{Number(booking.serviceFee || 0).toLocaleString('en-IN')}
                  </span>
                </div>
                <hr className="border-border-pink" />
                <div className="flex justify-between items-center">
                  <span className="font-label text-label-lg text-dark-rose">
                    Total Paid ({booking.paymentMethod || 'UPI'})
                  </span>
                  <span className="font-headline text-headline-md text-dark-rose tabular-nums">
                    ₹{Number(booking.totalFare || 0).toLocaleString('en-IN')}
                  </span>
                </div>
              </div>
            </div>

            {/* Actions Row */}
            <footer className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-border-pink no-print">
              <div className="flex flex-wrap items-center gap-3">
                <Link
                  to={getDigitalTicketPath(booking.id)}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-DEFAULT bg-sakura-btn text-on-sakura-btn font-label text-label-lg hover:bg-deep-sakura hover:text-on-deep-sakura transition-colors"
                >
                  <span className="material-symbols-outlined text-title-md">
                    confirmation_number
                  </span>
                  <span>Digital E-Ticket</span>
                </Link>
                <button
                  type="button"
                  onClick={function () {
                    setToastMsg('E-ticket PDF prepared for download.');
                  }}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-DEFAULT border border-border-pink bg-surface text-dark-rose font-label text-label-lg hover:bg-background-pink"
                >
                  <span className="material-symbols-outlined text-title-md">
                    download
                  </span>
                  <span>Download</span>
                </button>
                <button
                  type="button"
                  onClick={function () {
                    window.print();
                  }}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-DEFAULT border border-border-pink bg-surface text-dark-rose font-label text-label-lg hover:bg-background-pink"
                >
                  <span className="material-symbols-outlined text-title-md">
                    print
                  </span>
                  <span>Print</span>
                </button>
              </div>

              {isCancellable && (
                <Link
                  to={getBookingCancelPath(booking.id)}
                  className="px-5 py-2.5 rounded-DEFAULT bg-error-red text-on-error-red font-label text-label-lg hover:opacity-90"
                >
                  Cancel Booking
                </Link>
              )}
            </footer>
          </div>
        </article>
      </main>
    </div>
  );
}

export default BookingDetailsPage;
