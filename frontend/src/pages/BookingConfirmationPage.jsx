import { Link } from 'react-router-dom';
import { ROUTES } from '../constants/routes';
import { useBooking } from '../context/BookingContext';
import { useData } from '../context/DataContext';

function BookingConfirmationPage() {
  const { bookingDraft } = useBooking();
  const { bookings } = useData();

  const booking = bookingDraft.confirmedBooking || bookings[0];

  if (!booking) {
    return (
      <div className="flex-1 bg-[#FBF5EF] flex items-center justify-center p-6">
        <div className="bg-white rounded-[12px] border border-[#E5E2DE] shadow-sm p-8 max-w-md w-full text-center flex flex-col gap-4">
          <h1 className="font-headline text-headline-md text-[#222222]">
            No Confirmed Booking Found
          </h1>
          <Link
            to={ROUTES.HOME}
            className="px-5 py-2.5 rounded-[10px] bg-[#E65313] text-white font-label text-label-lg hover:bg-[#D94A0D] transition-colors"
          >
            Back to Home
          </Link>
        </div>
      </div>
    );
  }

  const passengers = booking.passengers || [];
  const seatNumbers =
    booking.seats && booking.seats.length > 0
      ? booking.seats
      : passengers.map(function (pax) {
          return pax.seatNumber;
        });

  return (
    <div className="flex-1 bg-[#FBF5EF] text-[#222222] font-body">
      <div className="max-w-4xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10 flex flex-col gap-8">
        {/* Success Hero */}
        <div className="text-center flex flex-col items-center gap-3">
          <span className="w-16 h-16 rounded-full bg-[#F0FDF4] text-[#16A34A] border border-[#BBF7D0] flex items-center justify-center">
            <span
              className="material-symbols-outlined text-[36px]"
              style={{ fontVariationSettings: "'FILL' 1" }}
              aria-hidden="true"
            >
              check_circle
            </span>
          </span>
          <h1 className="font-headline text-headline-lg text-[#222222]">
            Your Booking is Confirmed!
          </h1>
          <p className="font-body text-body-lg text-[#68717E] max-w-lg">
            Your demo bus booking has been saved successfully. Review your ticket
            summary below.
          </p>
        </div>

        {/* Booking Confirmation Details Card */}
        <article className="bg-white rounded-[12px] border border-[#E5E2DE] shadow-sm overflow-hidden">
          <div className="bg-[#E65313] text-white px-6 py-4 flex flex-wrap items-center justify-between gap-4">
            <div>
              <span className="block font-label text-label-sm text-white/85">
                Booking ID
              </span>
              <p className="font-mono text-headline-md font-bold tabular-nums">
                {booking.id}
              </p>
            </div>
            <span className="px-3 py-1 rounded-full bg-white text-[#E65313] font-label text-label-sm font-semibold">
              Confirmed
            </span>
          </div>

          <div className="p-6 flex flex-col gap-6">
            {/* Bus & Journey Summary */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pb-5 border-b border-[#E5E2DE]">
              <div>
                <span className="block font-label text-label-sm text-[#68717E]">
                  Bus Details
                </span>
                <p className="font-title text-title-md text-[#222222] mt-0.5">
                  {booking.operatorName}
                </p>
                <p className="font-body text-body-md text-[#68717E]">
                  {booking.busType} • {booking.busNumber}
                </p>
              </div>

              <div>
                <span className="block font-label text-label-sm text-[#68717E]">
                  Route &amp; Timings
                </span>
                <p className="font-title text-title-md text-[#222222] mt-0.5">
                  {booking.from} → {booking.to}
                </p>
                <p className="font-body text-body-md text-[#68717E] tabular-nums">
                  {booking.journeyDate} • {booking.departureTime} –{' '}
                  {booking.arrivalTime}
                </p>
              </div>

              <div className="sm:text-right">
                <span className="block font-label text-label-sm text-[#68717E]">
                  Selected Seats
                </span>
                <p className="font-mono text-title-md font-semibold text-[#E65313] mt-0.5">
                  {seatNumbers.join(', ')}
                </p>
              </div>
            </div>

            {/* Boarding & Dropping Points */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pb-5 border-b border-[#E5E2DE]">
              <div className="p-4 rounded-[10px] bg-[#FBF5EF] border border-[#E5E2DE]">
                <span className="block font-label text-label-sm text-[#68717E]">
                  Boarding Point
                </span>
                <p className="font-title text-title-md text-[#222222] mt-0.5">
                  {booking.boardingPoint || booking.from}
                </p>
              </div>

              <div className="p-4 rounded-[10px] bg-[#FBF5EF] border border-[#E5E2DE]">
                <span className="block font-label text-label-sm text-[#68717E]">
                  Dropping Point
                </span>
                <p className="font-title text-title-md text-[#222222] mt-0.5">
                  {booking.droppingPoint || booking.to}
                </p>
              </div>
            </div>

            {/* Passengers & Total Amount */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 items-start">
              <div>
                <h2 className="font-label text-label-sm text-[#68717E] mb-2">
                  Passenger Names
                </h2>
                <ul className="flex flex-col gap-1.5 font-body text-body-md text-[#222222]">
                  {passengers.map(function (pax, index) {
                    return (
                      <li key={`${pax.seatNumber}-${index}`}>
                        {pax.fullName} ({pax.age} yrs, {pax.gender}) —{' '}
                        <span className="font-mono font-semibold text-[#E65313]">
                          Seat {pax.seatNumber}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              </div>

              <div className="sm:text-right">
                <span className="block font-label text-label-sm text-[#68717E]">
                  Total Amount
                </span>
                <p className="font-headline text-headline-lg text-[#E65313] tabular-nums mt-0.5">
                  ₹{Number(booking.totalFare || 0).toLocaleString('en-IN')}
                </p>
                {booking.couponCode && (
                  <p className="font-body text-[13px] text-[#16A34A] mt-1">
                    Coupon <strong>{booking.couponCode}</strong> applied (-₹
                    {Number(booking.discountAmount || 0).toLocaleString('en-IN')})
                  </p>
                )}
              </div>
            </div>
          </div>
        </article>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center justify-center gap-4">
          <Link
            to={ROUTES.MY_BOOKINGS}
            className="px-6 py-3 rounded-[10px] bg-[#E65313] text-white font-label text-label-lg shadow-sm hover:bg-[#D94A0D] transition-all duration-200"
          >
            View My Booking
          </Link>
          <Link
            to={ROUTES.HOME}
            className="px-6 py-3 rounded-[10px] border border-[#E5E2DE] bg-white text-[#222222] font-label text-label-lg hover:border-[#E65313] transition-colors"
          >
            Back to Home
          </Link>
        </div>
      </div>
    </div>
  );
}

export default BookingConfirmationPage;
