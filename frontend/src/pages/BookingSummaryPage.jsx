import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ROUTES } from '../constants/routes';
import { useAuth } from '../context/AuthContext';
import { useBooking } from '../context/BookingContext';
import { useData } from '../context/DataContext';
import { validateAndCalculateCoupon } from '../data/offersData';

// Helper to find full boarding/dropping address details from the selected value
function getPointDetails(pointsList, selectedLabel, fallbackCity, fallbackTime) {
  const list = pointsList || [];
  const matched = list.find(function (pt) {
    return `${pt.name} (${pt.time})` === selectedLabel;
  });

  if (matched) {
    return {
      name: matched.name,
      address:
        matched.address ||
        `${matched.landmark || 'Main Bus Stand'}, ${fallbackCity}`,
      time: matched.time || fallbackTime,
    };
  }

  return {
    name: selectedLabel || `${fallbackCity} Main Stand`,
    address: `Main Terminal, ${fallbackCity}`,
    time: fallbackTime,
  };
}

function BookingSummaryPage() {
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  const { buses, bookings, addBooking } = useData();
  const { bookingDraft, setSelectedCouponCode, clearPromoCode, completeBooking } =
    useBooking();

  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const [couponInput, setCouponInput] = useState(bookingDraft.promoCode || '');
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [couponMessage, setCouponMessage] = useState('');
  const [couponError, setCouponError] = useState('');

  const selectedBus =
    bookingDraft.selectedBus ||
    buses.find(function (bus) {
      return bus.id === bookingDraft.selectedBusId;
    });

  const selectedSeats = bookingDraft.selectedSeats || [];
  const passengers = bookingDraft.passengers || [];

  if (!selectedBus || selectedSeats.length === 0 || passengers.length === 0) {
    return (
      <div className="flex-1 bg-[#FBF5EF] flex items-center justify-center p-6">
        <div className="bg-white rounded-[12px] border border-[#E5E2DE] shadow-sm p-8 max-w-md w-full text-center flex flex-col gap-4">
          <h1 className="font-headline text-headline-md text-[#222222]">
            Incomplete Booking Details
          </h1>
          <p className="font-body text-body-md text-[#68717E]">
            Please select your bus, seats, boarding/dropping points, and passenger
            details before reviewing your booking.
          </p>
          <Link
            to={ROUTES.SEARCH}
            className="px-5 py-2.5 rounded-[10px] bg-[#E65313] text-white font-label text-label-lg hover:bg-[#D94A0D] transition-colors"
          >
            Search Buses
          </Link>
        </div>
      </div>
    );
  }

  const journeyDate = bookingDraft.journeyDate || 'Upcoming';
  const boardingInfo = getPointDetails(
    selectedBus.boardingPoints,
    bookingDraft.boardingPoint,
    selectedBus.from,
    selectedBus.departureTime
  );
  const droppingInfo = getPointDetails(
    selectedBus.droppingPoints,
    bookingDraft.droppingPoint,
    selectedBus.to,
    selectedBus.arrivalTime
  );

  const seatNumbers = selectedSeats.map(function (seat) {
    return seat.seatNumber || seat.id;
  });

  // Calculate original ticket amount using the selected seat prices / bus price
  const pricePerSeat = selectedBus.price || 850;
  let originalTicketAmount = 0;
  selectedSeats.forEach(function (seat) {
    originalTicketAmount = originalTicketAmount + (seat.price || pricePerSeat);
  });

  // Find current user's existing bookings for first-time coupon validation
  const userBookings = bookings.filter(function (booking) {
    if (!currentUser) {
      return booking.userId === 'guest-user';
    }
    return booking.userId === currentUser.id;
  });

  // Auto-apply preselected coupon code when arriving from the Offers page
  useEffect(
    function () {
      if (!bookingDraft.promoCode) return;
      const result = validateAndCalculateCoupon(
        bookingDraft.promoCode,
        originalTicketAmount,
        journeyDate,
        userBookings
      );
      if (result.valid) {
        setAppliedCoupon({
          code: result.offer.code,
          discountAmount: result.discountAmount,
        });
        setCouponMessage(result.message);
        setCouponError('');
      } else {
        setAppliedCoupon(null);
        setCouponMessage('');
        setCouponError(result.message);
      }
    },
    [bookingDraft.promoCode, originalTicketAmount, journeyDate]
  );

  const discountAmount = appliedCoupon ? appliedCoupon.discountAmount : 0;
  const finalPayableAmount = Math.max(0, originalTicketAmount - discountAmount);

  function handleApplyCoupon() {
    setCouponError('');
    setCouponMessage('');

    const result = validateAndCalculateCoupon(
      couponInput,
      originalTicketAmount,
      journeyDate,
      userBookings
    );

    if (!result.valid) {
      setAppliedCoupon(null);
      setCouponError(result.message);
      return;
    }

    setAppliedCoupon({
      code: result.offer.code,
      discountAmount: result.discountAmount,
    });
    setSelectedCouponCode(result.offer.code);
    setCouponMessage(result.message);
  }

  function handleRemoveCoupon() {
    setCouponInput('');
    setAppliedCoupon(null);
    setCouponMessage('');
    setCouponError('');
    clearPromoCode();
  }

  function handleConfirmBooking() {
    if (!agreedToTerms) {
      return;
    }

    // Generate a unique demo booking ID
    const randomCode = Math.floor(100000 + Math.random() * 900000);
    const bookingId = `SKR-${randomCode}`;

    const newBooking = {
      id: bookingId,
      userId: currentUser ? currentUser.id : 'guest-user',
      busId: selectedBus.id,
      operatorName: selectedBus.operatorName,
      busNumber: selectedBus.busNumber,
      busType: selectedBus.busType,
      from: selectedBus.from,
      to: selectedBus.to,
      boardingPoint: `${boardingInfo.name} (${boardingInfo.time})`,
      droppingPoint: `${droppingInfo.name} (${droppingInfo.time})`,
      boardingAddress: boardingInfo.address,
      droppingAddress: droppingInfo.address,
      journeyDate: journeyDate,
      departureTime: selectedBus.departureTime,
      arrivalTime: selectedBus.arrivalTime,
      duration: selectedBus.duration,
      seats: seatNumbers,
      passengers: passengers,
      contactInfo: bookingDraft.contactInfo || {},
      originalAmount: originalTicketAmount,
      couponCode: appliedCoupon ? appliedCoupon.code : '',
      discountAmount: discountAmount,
      totalFare: finalPayableAmount,
      status: 'Confirmed',
      paymentMethod: 'Demo Booking',
      bookedAt: new Date().toISOString().slice(0, 10),
    };

    // Save in DataContext (localStorage) and BookingContext
    addBooking(newBooking);
    completeBooking(newBooking);
    navigate(ROUTES.BOOKING_CONFIRMATION);
  }

  return (
    <div className="flex-1 bg-[#FBF5EF] text-[#222222] font-body">
      <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 flex flex-col gap-6">
        {/* Top Back Navigation & Stepper */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Link
            to={ROUTES.PASSENGER_DETAILS}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[10px] bg-white border border-[#E5E2DE] hover:border-[#E65313] font-label text-label-sm text-[#222222] transition-colors"
          >
            <span className="material-symbols-outlined text-[18px]">
              arrow_back
            </span>
            <span>Back to Passenger Details</span>
          </Link>

          <div className="flex flex-wrap items-center gap-2 font-label text-label-sm text-[#68717E]">
            <span className="px-3 py-1 rounded-full bg-white border border-[#E5E2DE]">
              1. Seats
            </span>
            <span>→</span>
            <span className="px-3 py-1 rounded-full bg-white border border-[#E5E2DE]">
              2. Boarding &amp; Dropping
            </span>
            <span>→</span>
            <span className="px-3 py-1 rounded-full bg-white border border-[#E5E2DE]">
              3. Passenger Details
            </span>
            <span>→</span>
            <span className="px-3 py-1 rounded-full bg-[#FFF3F0] text-[#E65313] font-semibold border border-[#E65313]/30">
              4. Booking Review
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column: Complete Review Details */}
          <div className="lg:col-span-8 flex flex-col gap-6">
            {/* Journey Details Card */}
            <section className="bg-white rounded-[12px] border border-[#E5E2DE] shadow-sm p-5 sm:p-6">
              <header className="pb-3 mb-4 border-b border-[#E5E2DE]">
                <h1 className="font-headline text-headline-md text-[#222222]">
                  Booking Review
                </h1>
                <p className="font-body text-body-md text-[#68717E] mt-0.5">
                  Please review all journey, seat, and passenger details before
                  confirming.
                </p>
              </header>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                <div>
                  <span className="block font-label text-label-sm text-[#68717E]">
                    Bus Operator
                  </span>
                  <p className="font-title text-title-md text-[#222222]">
                    {selectedBus.operatorName}
                  </p>
                </div>

                <div>
                  <span className="block font-label text-label-sm text-[#68717E]">
                    Bus Type
                  </span>
                  <p className="font-body text-body-md font-medium text-[#222222]">
                    {selectedBus.busType}
                  </p>
                </div>

                <div>
                  <span className="block font-label text-label-sm text-[#68717E]">
                    Route
                  </span>
                  <p className="font-title text-title-md text-[#222222]">
                    {selectedBus.from} → {selectedBus.to}
                  </p>
                </div>

                <div>
                  <span className="block font-label text-label-sm text-[#68717E]">
                    Journey Date
                  </span>
                  <p className="font-body text-body-md font-medium text-[#222222] tabular-nums">
                    {journeyDate}
                  </p>
                </div>

                <div>
                  <span className="block font-label text-label-sm text-[#68717E]">
                    Departure &amp; Arrival
                  </span>
                  <p className="font-body text-body-md font-medium text-[#222222] tabular-nums">
                    {selectedBus.departureTime} – {selectedBus.arrivalTime}
                  </p>
                </div>

                <div>
                  <span className="block font-label text-label-sm text-[#68717E]">
                    Duration
                  </span>
                  <p className="font-body text-body-md font-medium text-[#222222] tabular-nums">
                    {selectedBus.duration}
                  </p>
                </div>
              </div>
            </section>

            {/* Boarding & Dropping Details Card */}
            <section className="bg-white rounded-[12px] border border-[#E5E2DE] shadow-sm p-5 sm:p-6">
              <h2 className="font-headline text-headline-md text-[#222222] pb-3 mb-4 border-b border-[#E5E2DE]">
                Boarding &amp; Dropping Details
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div className="p-4 rounded-[10px] bg-[#FBF5EF] border border-[#E5E2DE]">
                  <span className="block font-label text-label-sm text-[#E65313] uppercase tracking-wide mb-1">
                    Boarding Point
                  </span>
                  <p className="font-title text-title-md text-[#222222]">
                    {boardingInfo.name}
                  </p>
                  <p className="font-body text-body-md text-[#68717E] mt-0.5">
                    {boardingInfo.address}
                  </p>
                  <p className="font-mono text-mono-md text-[#222222] mt-2 tabular-nums">
                    Departure: {boardingInfo.time}
                  </p>
                </div>

                <div className="p-4 rounded-[10px] bg-[#FBF5EF] border border-[#E5E2DE]">
                  <span className="block font-label text-label-sm text-[#E65313] uppercase tracking-wide mb-1">
                    Dropping Point
                  </span>
                  <p className="font-title text-title-md text-[#222222]">
                    {droppingInfo.name}
                  </p>
                  <p className="font-body text-body-md text-[#68717E] mt-0.5">
                    {droppingInfo.address}
                  </p>
                  <p className="font-mono text-mono-md text-[#222222] mt-2 tabular-nums">
                    Arrival: {droppingInfo.time}
                  </p>
                </div>
              </div>
            </section>

            {/* Seat Details Card */}
            <section className="bg-white rounded-[12px] border border-[#E5E2DE] shadow-sm p-5 sm:p-6">
              <h2 className="font-headline text-headline-md text-[#222222] pb-3 mb-4 border-b border-[#E5E2DE]">
                Seat Details
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <span className="block font-label text-label-sm text-[#68717E]">
                    Selected Seats
                  </span>
                  <p className="font-mono text-mono-md font-semibold text-[#E65313] mt-0.5">
                    {seatNumbers.join(', ')}
                  </p>
                </div>

                <div>
                  <span className="block font-label text-label-sm text-[#68717E]">
                    Total Seats
                  </span>
                  <p className="font-title text-title-md text-[#222222] tabular-nums mt-0.5">
                    {selectedSeats.length}
                  </p>
                </div>

                <div>
                  <span className="block font-label text-label-sm text-[#68717E]">
                    Seat Type
                  </span>
                  <p className="font-body text-body-md font-medium text-[#222222] mt-0.5">
                    {selectedBus.seatCategory || selectedBus.busType}
                  </p>
                </div>
              </div>
            </section>

            {/* Passenger Details Card */}
            <section className="bg-white rounded-[12px] border border-[#E5E2DE] shadow-sm p-5 sm:p-6 flex flex-col gap-4">
              <header className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#E5E2DE]">
                <h2 className="font-headline text-headline-md text-[#222222]">
                  Passenger &amp; Contact Details
                </h2>
                <Link
                  to={ROUTES.PASSENGER_DETAILS}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-[10px] border border-[#E5E2DE] bg-white text-[#E65313] font-label text-label-sm hover:border-[#E65313] transition-colors"
                >
                  <span className="material-symbols-outlined text-[16px]">
                    edit
                  </span>
                  <span>Edit</span>
                </Link>
              </header>

              <div className="divide-y divide-[#E5E2DE] border border-[#E5E2DE] rounded-[10px]">
                {passengers.map(function (pax, index) {
                  return (
                    <div
                      key={`${pax.seatNumber}-${index}`}
                      className="px-4 py-3 flex flex-wrap items-center justify-between gap-3"
                    >
                      <div>
                        <p className="font-title text-title-md text-[#222222]">
                          {pax.fullName}
                        </p>
                        <p className="font-body text-body-md text-[#68717E]">
                          Age: {pax.age} • Gender: {pax.gender}
                        </p>
                      </div>
                      <span className="px-3 py-1 rounded-full bg-[#FFF3F0] text-[#E65313] font-mono text-mono-md font-semibold">
                        Seat {pax.seatNumber}
                      </span>
                    </div>
                  );
                })}
              </div>

              <div className="p-4 rounded-[10px] bg-[#FBF5EF] border border-[#E5E2DE] flex flex-wrap items-center justify-between gap-3 text-body-md">
                <span>
                  <span className="text-[#68717E]">Mobile: </span>
                  <strong className="text-[#222222] tabular-nums">
                    {(bookingDraft.contactInfo && bookingDraft.contactInfo.phone) ||
                      'N/A'}
                  </strong>
                </span>
                <span>
                  <span className="text-[#68717E]">Email: </span>
                  <strong className="text-[#222222]">
                    {(bookingDraft.contactInfo && bookingDraft.contactInfo.email) ||
                      'N/A'}
                  </strong>
                </span>
              </div>
            </section>
          </div>

          {/* Right Column: Apply Coupon, Fare Summary & Confirm Booking */}
          <aside className="lg:col-span-4 lg:sticky lg:top-24 flex flex-col gap-5">
            {/* Apply Coupon Card */}
            <section className="bg-white rounded-[12px] border border-[#E5E2DE] shadow-sm p-6 flex flex-col gap-3">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-headline text-title-md text-[#222222]">
                  Apply Coupon
                </h2>
                <Link
                  to={`${ROUTES.HOME}#offers`}
                  className="font-label text-label-sm text-[#E65313] hover:underline"
                >
                  View Offers
                </Link>
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={couponInput}
                  onChange={function (event) {
                    setCouponInput(event.target.value.toUpperCase());
                    setCouponError('');
                  }}
                  placeholder="Enter code (e.g. SAKURA15)"
                  className="flex-1 min-w-0 px-3.5 py-2 rounded-[10px] border border-[#E5E2DE] bg-white font-mono text-body-md text-[#222222] uppercase focus:border-[#E65313]"
                />
                <button
                  type="button"
                  onClick={handleApplyCoupon}
                  className="px-4 py-2 rounded-[10px] bg-[#E65313] text-white font-label text-label-sm hover:bg-[#D94A0D] transition-colors shrink-0"
                >
                  Apply
                </button>
              </div>

              {appliedCoupon && (
                <div className="flex items-center justify-between gap-2 px-3 py-2 rounded-[8px] bg-[#F0FDF4] border border-[#BBF7D0] text-[12.5px] text-[#166534]">
                  <span className="font-medium">{couponMessage}</span>
                  <button
                    type="button"
                    onClick={handleRemoveCoupon}
                    className="font-semibold text-[#E40014] hover:underline shrink-0"
                  >
                    Remove Coupon
                  </button>
                </div>
              )}

              {couponError && (
                <p role="alert" className="text-[12.5px] text-[#E40014] font-medium">
                  {couponError}
                </p>
              )}
            </section>

            {/* Fare Summary Card */}
            <article className="bg-white rounded-[12px] border border-[#E5E2DE] shadow-sm p-6 flex flex-col gap-5">
              <header className="pb-3 border-b border-[#E5E2DE]">
                <h2 className="font-headline text-headline-md text-[#222222]">
                  Fare Summary
                </h2>
                <p className="font-body text-body-md text-[#68717E] mt-0.5">
                  Demo booking confirmation (no real charge).
                </p>
              </header>

              <div className="flex flex-col gap-3 text-body-md">
                <div className="flex items-center justify-between">
                  <span className="text-[#68717E]">Ticket Price per Seat</span>
                  <span className="font-medium text-[#222222] tabular-nums">
                    ₹{pricePerSeat.toLocaleString('en-IN')}
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-[#68717E]">Number of Seats</span>
                  <span className="font-medium text-[#222222] tabular-nums">
                    {selectedSeats.length}
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-[#68717E]">Original Ticket Amount</span>
                  <span className="font-medium text-[#222222] tabular-nums">
                    ₹{originalTicketAmount.toLocaleString('en-IN')}
                  </span>
                </div>

                {appliedCoupon && (
                  <>
                    <div className="flex items-center justify-between">
                      <span className="text-[#68717E]">Coupon Code</span>
                      <span className="font-mono font-semibold text-[#E65313]">
                        {appliedCoupon.code}
                      </span>
                    </div>

                    <div className="flex items-center justify-between text-[#16A34A]">
                      <span>Discount Amount</span>
                      <span className="font-semibold tabular-nums">
                        -₹{discountAmount.toLocaleString('en-IN')}
                      </span>
                    </div>
                  </>
                )}

                <hr className="border-[#E5E2DE]" />

                <div className="flex items-center justify-between">
                  <span className="font-title text-title-md text-[#222222]">
                    Final Payable Amount
                  </span>
                  <span className="font-headline text-headline-md text-[#E65313] tabular-nums">
                    ₹{finalPayableAmount.toLocaleString('en-IN')}
                  </span>
                </div>
              </div>

              {/* Terms and Conditions Checkbox */}
              <label className="flex items-start gap-2.5 p-3.5 rounded-[10px] bg-[#FBF5EF] border border-[#E5E2DE] cursor-pointer">
                <input
                  type="checkbox"
                  checked={agreedToTerms}
                  onChange={function (event) {
                    setAgreedToTerms(event.target.checked);
                  }}
                  className="mt-0.5 w-4 h-4 rounded accent-[#E65313] cursor-pointer shrink-0"
                />
                <span className="font-body text-[13px] text-[#222222]">
                  I agree to the Terms and Conditions and Cancellation Policy.
                </span>
              </label>

              <button
                type="button"
                disabled={!agreedToTerms}
                onClick={handleConfirmBooking}
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-[10px] bg-[#E65313] text-white font-label text-label-lg shadow-sm hover:bg-[#D94A0D] transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <span>Confirm Booking</span>
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  check_circle
                </span>
              </button>
            </article>
          </aside>
        </div>
      </div>
    </div>
  );
}

export default BookingSummaryPage;
