import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ROUTES } from '../constants/routes';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';

// Simple helper to pick badge colors for Confirmed, Cancelled, and Completed
function getStatusBadgeClasses(status) {
  if (status === 'Confirmed') {
    return 'bg-[#F0FDF4] text-[#16A34A] border border-[#BBF7D0]';
  }
  if (status === 'Cancelled') {
    return 'bg-[#FEF2F2] text-[#E40014] border border-[#FECACA]';
  }
  if (status === 'Completed') {
    return 'bg-[#F3F4F6] text-[#68717E] border border-[#E5E2DE]';
  }
  return 'bg-[#FFF3F0] text-[#E65313] border border-[#E65313]/30';
}

function MyBookingsPage() {
  const { currentUser } = useAuth();
  const { bookings, cancelBooking } = useData();

  const [selectedFilter, setSelectedFilter] = useState('All Bookings');
  const [searchQuery, setSearchQuery] = useState('');
  const [detailsBooking, setDetailsBooking] = useState(null);
  const [cancelTarget, setCancelTarget] = useState(null);

  // Show only the logged-in user's bookings (prevent seeing other demo users' bookings)
  const visibleBookings = bookings.filter(function (booking) {
    if (!currentUser) {
      return booking.userId === 'guest-user';
    }
    const bookingEmail =
      (booking.contactInfo && booking.contactInfo.email) ||
      booking.contactEmail ||
      '';
    return (
      booking.userId === currentUser.id ||
      bookingEmail.toLowerCase() === currentUser.email.toLowerCase()
    );
  });

  // Filter by status tab and Booking ID search
  const filteredBookings = visibleBookings.filter(function (booking) {
    let matchesStatus = true;
    if (selectedFilter === 'Confirmed') {
      matchesStatus = booking.status === 'Confirmed';
    } else if (selectedFilter === 'Cancelled') {
      matchesStatus = booking.status === 'Cancelled';
    } else if (selectedFilter === 'Completed') {
      matchesStatus = booking.status === 'Completed';
    }

    const cleanQuery = searchQuery.trim().toLowerCase();
    const matchesSearch =
      cleanQuery === '' || booking.id.toLowerCase().includes(cleanQuery);

    return matchesStatus && matchesSearch;
  });

  // Count bookings per filter tab
  const allCount = visibleBookings.length;
  const confirmedCount = visibleBookings.filter(function (b) {
    return b.status === 'Confirmed';
  }).length;
  const cancelledCount = visibleBookings.filter(function (b) {
    return b.status === 'Cancelled';
  }).length;
  const completedCount = visibleBookings.filter(function (b) {
    return b.status === 'Completed';
  }).length;

  const filterTabs = [
    { label: 'All Bookings', count: allCount },
    { label: 'Confirmed', count: confirmedCount },
    { label: 'Cancelled', count: cancelledCount },
    { label: 'Completed', count: completedCount },
  ];

  function handleConfirmCancel() {
    if (!cancelTarget) {
      return;
    }
    cancelBooking(cancelTarget.id, 'Cancelled by user');
    setCancelTarget(null);
  }

  return (
    <div className="flex-1 bg-[#FBF5EF] text-[#222222] font-body">
      <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col gap-6">
        {/* Page Header */}
        <section className="bg-white rounded-[12px] border border-[#E5E2DE] shadow-sm p-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-headline text-headline-lg-mobile sm:text-headline-lg text-[#222222]">
              My Bookings
            </h1>
            <p className="font-body text-body-md text-[#68717E] mt-1">
              View your confirmed bus tickets, check booking details, or cancel
              upcoming trips.
            </p>
          </div>
          <Link
            to={ROUTES.HOME}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-[10px] bg-[#E65313] text-white font-label text-label-lg hover:bg-[#D94A0D] transition-colors"
          >
            <span>Explore Buses</span>
          </Link>
        </section>

        {/* Filter Tabs & Booking ID Search */}
        <section className="bg-white rounded-[12px] border border-[#E5E2DE] shadow-sm p-5 flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-2">
              {filterTabs.map(function (tab) {
                const isActive = selectedFilter === tab.label;
                return (
                  <button
                    key={tab.label}
                    type="button"
                    onClick={function () {
                      setSelectedFilter(tab.label);
                    }}
                    className={
                      isActive
                        ? 'px-4 py-2 rounded-[10px] bg-[#E65313] text-white font-label text-label-sm transition-colors'
                        : 'px-4 py-2 rounded-[10px] bg-[#FBF5EF] text-[#222222] border border-[#E5E2DE] font-label text-label-sm hover:border-[#E65313] transition-colors'
                    }
                  >
                    {tab.label} ({tab.count})
                  </button>
                );
              })}
            </div>

            <div className="relative w-full sm:w-72">
              <span
                className="material-symbols-outlined text-[#68717E] text-[18px] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              >
                search
              </span>
              <input
                type="search"
                value={searchQuery}
                onChange={function (event) {
                  setSearchQuery(event.target.value);
                }}
                placeholder="Search by Booking ID (e.g. SKR-...)"
                className="w-full pl-9 pr-3.5 py-2 rounded-[10px] border border-[#E5E2DE] bg-white text-body-md text-[#222222] placeholder:text-[#68717E] focus:border-[#E65313]"
              />
            </div>
          </div>
        </section>

        {/* Empty State or Booking Cards */}
        {filteredBookings.length === 0 ? (
          <section className="bg-white rounded-[12px] border border-[#E5E2DE] shadow-sm p-12 text-center flex flex-col items-center gap-4">
            <span className="w-14 h-14 rounded-full bg-[#FFF3F0] text-[#E65313] flex items-center justify-center">
              <span className="material-symbols-outlined text-[28px]">
                confirmation_number
              </span>
            </span>
            <h2 className="font-headline text-headline-md text-[#222222]">
              No bookings found.
            </h2>
            <p className="font-body text-body-md text-[#68717E] max-w-md">
              {visibleBookings.length === 0
                ? 'You have not booked any bus journeys yet.'
                : 'No bookings match your current filter or Booking ID search.'}
            </p>
            <Link
              to={ROUTES.HOME}
              className="px-6 py-2.5 rounded-[10px] bg-[#E65313] text-white font-label text-label-lg hover:bg-[#D94A0D] transition-colors"
            >
              Explore Buses
            </Link>
          </section>
        ) : (
          <div className="flex flex-col gap-4">
            {filteredBookings.map(function (booking) {
              const seatsList = booking.seats || [];
              const passengerList = booking.passengers || [];
              const passengerCount =
                passengerList.length > 0 ? passengerList.length : seatsList.length;
              const isConfirmed = booking.status === 'Confirmed';

              return (
                <article
                  key={booking.id}
                  className="bg-white rounded-[12px] border border-[#E5E2DE] shadow-sm p-5 sm:p-6 flex flex-col gap-4"
                >
                  {/* Card Top Row: ID, Status, Amount */}
                  <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-[#E5E2DE]">
                    <div>
                      <div className="flex flex-wrap items-center gap-2.5">
                        <span className="font-mono text-mono-md font-semibold text-[#E65313]">
                          {booking.id}
                        </span>
                        <span
                          className={`px-3 py-0.5 rounded-full font-label text-label-sm font-semibold ${getStatusBadgeClasses(
                            booking.status
                          )}`}
                        >
                          {booking.status}
                        </span>
                      </div>
                      <h2 className="font-headline text-headline-md text-[#222222] mt-1">
                        {booking.operatorName}
                      </h2>
                      <p className="font-body text-body-md text-[#68717E]">
                        {booking.busType}
                      </p>
                    </div>

                    <div className="text-left sm:text-right">
                      <span className="block font-label text-label-sm text-[#68717E]">
                        Total Amount
                      </span>
                      <span className="font-headline text-headline-md text-[#E65313] tabular-nums">
                        ₹{Number(booking.totalFare || 0).toLocaleString('en-IN')}
                      </span>
                    </div>
                  </div>

                  {/* Card Middle Row: Route, Date, Timings, Seats, Passengers */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                    <div>
                      <span className="block font-label text-label-sm text-[#68717E]">
                        Route
                      </span>
                      <p className="font-title text-title-md text-[#222222]">
                        {booking.from} → {booking.to}
                      </p>
                    </div>

                    <div>
                      <span className="block font-label text-label-sm text-[#68717E]">
                        Journey Date &amp; Time
                      </span>
                      <p className="font-body text-body-md font-medium text-[#222222] tabular-nums">
                        {booking.journeyDate}
                      </p>
                      <p className="font-body text-label-sm text-[#68717E] tabular-nums">
                        {booking.departureTime} – {booking.arrivalTime}
                      </p>
                    </div>

                    <div>
                      <span className="block font-label text-label-sm text-[#68717E]">
                        Selected Seats
                      </span>
                      <p className="font-mono text-mono-md font-semibold text-[#E65313]">
                        {seatsList.length > 0 ? seatsList.join(', ') : 'N/A'}
                      </p>
                    </div>

                    <div>
                      <span className="block font-label text-label-sm text-[#68717E]">
                        Passengers
                      </span>
                      <p className="font-title text-title-md text-[#222222] tabular-nums">
                        {passengerCount}{' '}
                        {passengerCount === 1 ? 'Passenger' : 'Passengers'}
                      </p>
                    </div>
                  </div>

                  {/* Card Footer: Actions */}
                  <div className="flex flex-wrap items-center justify-end gap-3 pt-2 border-t border-[#E5E2DE]">
                    <button
                      type="button"
                      onClick={function () {
                        setDetailsBooking(booking);
                      }}
                      className="px-4 py-2 rounded-[10px] border border-[#E5E2DE] bg-white text-[#222222] font-label text-label-sm hover:border-[#E65313] hover:text-[#E65313] transition-colors"
                    >
                      View Details
                    </button>

                    {isConfirmed && (
                      <button
                        type="button"
                        onClick={function () {
                          setCancelTarget(booking);
                        }}
                        className="px-4 py-2 rounded-[10px] border border-[#FECACA] bg-[#FEF2F2] text-[#E40014] font-label text-label-sm hover:bg-[#FEE2E2] transition-colors"
                      >
                        Cancel Booking
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* View Booking Details Modal */}
      {detailsBooking && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#222222]/50"
          role="dialog"
          aria-modal="true"
          aria-labelledby="booking-details-title"
          onClick={function () {
            setDetailsBooking(null);
          }}
        >
          <div
            className="bg-white rounded-[12px] border border-[#E5E2DE] shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 flex flex-col gap-5"
            onClick={function (event) {
              event.stopPropagation();
            }}
          >
            <header className="flex items-start justify-between gap-4 pb-3 border-b border-[#E5E2DE]">
              <div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <h2
                    id="booking-details-title"
                    className="font-headline text-headline-md text-[#222222]"
                  >
                    Booking Details
                  </h2>
                  <span
                    className={`px-3 py-0.5 rounded-full font-label text-label-sm font-semibold ${getStatusBadgeClasses(
                      detailsBooking.status
                    )}`}
                  >
                    {detailsBooking.status}
                  </span>
                </div>
                <p className="font-mono text-mono-md text-[#E65313] mt-1">
                  {detailsBooking.id}
                </p>
              </div>
              <button
                type="button"
                aria-label="Close details"
                onClick={function () {
                  setDetailsBooking(null);
                }}
                className="p-1.5 rounded-[8px] text-[#68717E] hover:bg-[#FBF5EF]"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </header>

            {/* Journey Info */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-[10px] bg-[#FBF5EF] border border-[#E5E2DE] text-body-md">
              <div>
                <span className="block font-label text-label-sm text-[#68717E]">
                  Bus Operator &amp; Type
                </span>
                <p className="font-semibold text-[#222222]">
                  {detailsBooking.operatorName}
                </p>
                <p className="text-[#68717E]">{detailsBooking.busType}</p>
              </div>
              <div>
                <span className="block font-label text-label-sm text-[#68717E]">
                  Route &amp; Date
                </span>
                <p className="font-semibold text-[#222222]">
                  {detailsBooking.from} → {detailsBooking.to}
                </p>
                <p className="text-[#68717E] tabular-nums">
                  {detailsBooking.journeyDate} • {detailsBooking.departureTime} –{' '}
                  {detailsBooking.arrivalTime}
                </p>
              </div>
              <div>
                <span className="block font-label text-label-sm text-[#68717E]">
                  Boarding Point
                </span>
                <p className="font-medium text-[#222222]">
                  {detailsBooking.boardingPoint || detailsBooking.from}
                </p>
              </div>
              <div>
                <span className="block font-label text-label-sm text-[#68717E]">
                  Dropping Point
                </span>
                <p className="font-medium text-[#222222]">
                  {detailsBooking.droppingPoint || detailsBooking.to}
                </p>
              </div>
            </div>

            {/* Passengers */}
            <div>
              <h3 className="font-title text-title-md text-[#222222] mb-2">
                Passenger Details
              </h3>
              <div className="divide-y divide-[#E5E2DE] border border-[#E5E2DE] rounded-[10px]">
                {(detailsBooking.passengers || []).map(function (pax, index) {
                  return (
                    <div
                      key={`${pax.seatNumber}-${index}`}
                      className="px-4 py-2.5 flex items-center justify-between gap-2 text-body-md"
                    >
                      <span>
                        <strong className="text-[#222222]">{pax.fullName}</strong>{' '}
                        <span className="text-[#68717E]">
                          ({pax.age} yrs, {pax.gender})
                        </span>
                      </span>
                      <span className="font-mono font-semibold text-[#E65313]">
                        Seat {pax.seatNumber}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Contact & Fare Breakdown */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-body-md">
              <div className="p-4 rounded-[10px] bg-[#FBF5EF] border border-[#E5E2DE]">
                <span className="block font-label text-label-sm text-[#68717E] mb-1">
                  Contact Information
                </span>
                <p className="text-[#222222]">
                  Mobile:{' '}
                  {(detailsBooking.contactInfo && detailsBooking.contactInfo.phone) ||
                    detailsBooking.contactPhone ||
                    'N/A'}
                </p>
                <p className="text-[#222222]">
                  Email:{' '}
                  {(detailsBooking.contactInfo && detailsBooking.contactInfo.email) ||
                    detailsBooking.contactEmail ||
                    'N/A'}
                </p>
              </div>

              <div className="p-4 rounded-[10px] bg-[#FBF5EF] border border-[#E5E2DE] flex flex-col justify-between gap-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-[#68717E]">Seats</span>
                  <span className="font-mono font-semibold text-[#222222]">
                    {(detailsBooking.seats || []).join(', ')}
                  </span>
                </div>
                {detailsBooking.couponCode && (
                  <div className="flex items-center justify-between text-[13px] text-[#16A34A]">
                    <span>Coupon ({detailsBooking.couponCode})</span>
                    <span className="font-semibold tabular-nums">
                      -₹
                      {Number(detailsBooking.discountAmount || 0).toLocaleString(
                        'en-IN'
                      )}
                    </span>
                  </div>
                )}
                <div className="flex items-center justify-between pt-2 border-t border-[#E5E2DE] mt-1">
                  <span className="font-title text-title-md text-[#222222]">
                    Total Fare
                  </span>
                  <span className="font-headline text-headline-md text-[#E65313] tabular-nums">
                    ₹{Number(detailsBooking.totalFare || 0).toLocaleString('en-IN')}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={function () {
                  setDetailsBooking(null);
                }}
                className="px-5 py-2 rounded-[10px] bg-[#E65313] text-white font-label text-label-sm hover:bg-[#D94A0D] transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Cancel Confirmation Modal */}
      {cancelTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#222222]/50"
          role="dialog"
          aria-modal="true"
          aria-labelledby="cancel-modal-title"
          onClick={function () {
            setCancelTarget(null);
          }}
        >
          <div
            className="bg-white rounded-[12px] border border-[#E5E2DE] shadow-xl max-w-md w-full p-6 flex flex-col gap-4"
            onClick={function (event) {
              event.stopPropagation();
            }}
          >
            <h2
              id="cancel-modal-title"
              className="font-headline text-headline-md text-[#222222]"
            >
              Cancel Booking?
            </h2>
            <p className="font-body text-body-md text-[#68717E]">
              Are you sure you want to cancel booking{' '}
              <strong className="text-[#222222] font-mono">
                {cancelTarget.id}
              </strong>{' '}
              ({cancelTarget.from} → {cancelTarget.to})? This action cannot be
              undone.
            </p>
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={function () {
                  setCancelTarget(null);
                }}
                className="px-4 py-2 rounded-[10px] border border-[#E5E2DE] bg-white text-[#222222] font-label text-label-sm hover:border-[#E65313] transition-colors"
              >
                Keep Booking
              </button>
              <button
                type="button"
                onClick={handleConfirmCancel}
                className="px-4 py-2 rounded-[10px] bg-[#E40014] text-white font-label text-label-sm hover:bg-[#B91C1C] transition-colors"
              >
                Confirm Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default MyBookingsPage;
