import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ROUTES, getSeatSelectionPath } from '../constants/routes';
import { useAuth } from '../context/AuthContext';
import { useBooking } from '../context/BookingContext';
import { useData } from '../context/DataContext';

function PassengerDetailsPage() {
  const { currentUser } = useAuth();
  const { buses } = useData();
  const { bookingDraft, savePassengerDetails } = useBooking();
  const navigate = useNavigate();

  // Reuse the selected bus from BookingContext
  const bus =
    bookingDraft.selectedBus ||
    buses.find(function (item) {
      return item.id === bookingDraft.selectedBusId;
    });

  const selectedSeats = bookingDraft.selectedSeats || [];

  // Create one passenger object for each selected seat
  const [passengers, setPassengers] = useState(function () {
    const saved = bookingDraft.passengers || [];
    return selectedSeats.map(function (seat, index) {
      const seatNumber = seat.seatNumber || seat.id;
      const existing = saved.find(function (item) {
        return item.seatNumber === seatNumber;
      });
      if (existing) {
        return existing;
      }
      return {
        seatNumber: seatNumber,
        fullName: index === 0 && currentUser ? currentUser.fullName || '' : '',
        age: '',
        gender: '',
      };
    });
  });

  const [mobileNumber, setMobileNumber] = useState(
    (bookingDraft.contactInfo && bookingDraft.contactInfo.phone) ||
      (currentUser && currentUser.phone) ||
      ''
  );
  const [emailAddress, setEmailAddress] = useState(
    (bookingDraft.contactInfo && bookingDraft.contactInfo.email) ||
      (currentUser && currentUser.email) ||
      ''
  );

  const [errors, setErrors] = useState({});
  const [formBannerError, setFormBannerError] = useState('');

  // If no bus or seats are selected, guide the user back
  if (!bus || selectedSeats.length === 0) {
    return (
      <div className="flex-1 bg-[#FBF5EF] flex items-center justify-center p-6">
        <div className="bg-white rounded-[12px] border border-[#E5E2DE] shadow-sm p-8 max-w-md w-full text-center flex flex-col gap-4">
          <h1 className="font-headline text-headline-md text-[#222222]">
            No Seats Selected
          </h1>
          <p className="font-body text-body-md text-[#68717E]">
            Please select your bus, seats, and boarding/dropping points before
            entering passenger details.
          </p>
          <Link
            to={bus ? getSeatSelectionPath(bus.id) : ROUTES.SEARCH}
            className="px-5 py-2.5 rounded-[10px] bg-[#E65313] text-white font-label text-label-lg hover:bg-[#D94A0D] transition-colors"
          >
            {bus ? 'Back to Seat Selection' : 'Search Buses'}
          </Link>
        </div>
      </div>
    );
  }

  const journeyDate = bookingDraft.journeyDate || 'Upcoming';
  const boardingPoint = bookingDraft.boardingPoint || 'Not selected';
  const droppingPoint = bookingDraft.droppingPoint || 'Not selected';

  const selectedSeatNumbers = selectedSeats.map(function (seat) {
    return seat.seatNumber || seat.id;
  });

  // Calculate base ticket amount from selected seats
  let baseTicketAmount = 0;
  selectedSeats.forEach(function (seat) {
    baseTicketAmount = baseTicketAmount + (seat.price || bus.price || 0);
  });

  const serviceCharge = Math.round(baseTicketAmount * 0.05);
  const totalAmount = baseTicketAmount + serviceCharge;

  // Update a single field for a specific passenger form
  function handlePassengerChange(index, fieldName, value) {
    const updatedList = passengers.map(function (pax, idx) {
      if (idx === index) {
        return { ...pax, [fieldName]: value };
      }
      return pax;
    });
    setPassengers(updatedList);

    // Clear the field error when the user edits it
    const errorKey = `${fieldName}_${index}`;
    if (errors[errorKey]) {
      const nextErrors = { ...errors };
      delete nextErrors[errorKey];
      setErrors(nextErrors);
    }
    setFormBannerError('');
  }

  // Validate all passenger forms and contact fields
  function handleContinue(event) {
    event.preventDefault();

    const nextErrors = {};
    let isValid = true;

    passengers.forEach(function (pax, index) {
      if (!pax.fullName || pax.fullName.trim() === '') {
        nextErrors[`fullName_${index}`] = 'Passenger name cannot be empty.';
        isValid = false;
      }

      const ageNumber = Number(pax.age);
      if (
        pax.age === '' ||
        Number.isNaN(ageNumber) ||
        ageNumber <= 0 ||
        ageNumber > 120
      ) {
        nextErrors[`age_${index}`] = 'Please enter a valid age greater than 0.';
        isValid = false;
      }

      if (!pax.gender || pax.gender === '') {
        nextErrors[`gender_${index}`] = 'Please select a gender.';
        isValid = false;
      }
    });

    const cleanMobile = mobileNumber.trim();
    if (!/^\d{10}$/.test(cleanMobile)) {
      nextErrors.mobile = 'Mobile number must contain exactly 10 digits.';
      isValid = false;
    }

    const cleanEmail = emailAddress.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      nextErrors.email = 'Please enter a valid email address.';
      isValid = false;
    }

    setErrors(nextErrors);

    if (!isValid) {
      setFormBannerError(
        'Please fix the highlighted passenger and contact details before continuing.'
      );
      return;
    }

    setFormBannerError('');
    savePassengerDetails(passengers, {
      phone: cleanMobile,
      email: cleanEmail,
    });
    navigate(ROUTES.BOOKING_SUMMARY);
  }

  return (
    <div className="flex-1 bg-[#FBF5EF] text-[#222222] font-body">
      <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 flex flex-col gap-6">
        {/* Top Back Navigation & Stepper */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Link
            to={ROUTES.BOARDING_DROPPING}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[10px] bg-white border border-[#E5E2DE] hover:border-[#E65313] font-label text-label-sm text-[#222222] transition-colors"
          >
            <span className="material-symbols-outlined text-[18px]">
              arrow_back
            </span>
            <span>Back to Boarding &amp; Dropping</span>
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
            <span className="px-3 py-1 rounded-full bg-[#FFF3F0] text-[#E65313] font-semibold border border-[#E65313]/30">
              3. Passenger Details
            </span>
            <span>→</span>
            <span className="px-3 py-1 rounded-full bg-white border border-[#E5E2DE]">
              4. Booking Review
            </span>
          </div>
        </div>

        {/* Journey Summary Header */}
        <section className="bg-white rounded-[12px] border border-[#E5E2DE] shadow-sm p-5 sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-[#E5E2DE]">
            <div>
              <h1 className="font-headline text-headline-md text-[#222222]">
                {bus.operatorName}
              </h1>
              <p className="font-body text-body-md text-[#68717E] mt-0.5">
                {bus.busType} • {bus.busNumber}
              </p>
            </div>
            <div className="text-left sm:text-right">
              <span className="block font-label text-label-sm text-[#68717E]">
                Total Ticket Price
              </span>
              <span className="font-headline text-headline-md text-[#E65313] tabular-nums">
                ₹{totalAmount.toLocaleString('en-IN')}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 pt-4">
            <div>
              <span className="block font-label text-label-sm text-[#68717E]">
                Route
              </span>
              <p className="font-title text-title-md text-[#222222]">
                {bus.from} → {bus.to}
              </p>
            </div>

            <div>
              <span className="block font-label text-label-sm text-[#68717E]">
                Journey Date
              </span>
              <p className="font-title text-title-md text-[#222222] tabular-nums">
                {journeyDate}
              </p>
            </div>

            <div>
              <span className="block font-label text-label-sm text-[#68717E]">
                Timings
              </span>
              <p className="font-title text-title-md text-[#222222] tabular-nums">
                {bus.departureTime} – {bus.arrivalTime}
              </p>
            </div>

            <div>
              <span className="block font-label text-label-sm text-[#68717E]">
                Boarding Point
              </span>
              <p className="font-body text-body-md font-medium text-[#222222]">
                {boardingPoint}
              </p>
            </div>

            <div>
              <span className="block font-label text-label-sm text-[#68717E]">
                Dropping Point
              </span>
              <p className="font-body text-body-md font-medium text-[#222222]">
                {droppingPoint}
              </p>
            </div>

            <div>
              <span className="block font-label text-label-sm text-[#68717E]">
                Selected Seats
              </span>
              <p className="font-mono text-mono-md font-semibold text-[#E65313]">
                {selectedSeatNumbers.join(', ')}
              </p>
            </div>
          </div>
        </section>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left: Passenger Forms & Contact Information */}
          <form
            onSubmit={handleContinue}
            noValidate
            className="lg:col-span-8 flex flex-col gap-6"
          >
            {/* One Passenger Card per Selected Seat */}
            {passengers.map(function (pax, index) {
              return (
                <section
                  key={pax.seatNumber}
                  className="bg-white rounded-[12px] border border-[#E5E2DE] shadow-sm p-5 sm:p-6 flex flex-col gap-4"
                >
                  <header className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#E5E2DE]">
                    <h2 className="font-headline text-headline-md text-[#222222]">
                      Passenger {index + 1}
                    </h2>
                    <span className="px-3 py-1 rounded-full bg-[#FFF3F0] text-[#E65313] font-mono text-mono-md font-semibold">
                      Seat {pax.seatNumber}
                    </span>
                  </header>

                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
                    <label className="sm:col-span-6 flex flex-col gap-1.5">
                      <span className="font-label text-label-lg text-[#222222]">
                        Passenger Name
                      </span>
                      <input
                        type="text"
                        value={pax.fullName}
                        onChange={function (event) {
                          handlePassengerChange(index, 'fullName', event.target.value);
                        }}
                        placeholder="Enter full name"
                        className="px-3.5 py-2.5 rounded-[10px] border border-[#E5E2DE] bg-white text-body-md text-[#222222] focus:border-[#E65313]"
                      />
                      {errors[`fullName_${index}`] && (
                        <span role="alert" className="text-[12.5px] text-[#E40014] font-medium">
                          {errors[`fullName_${index}`]}
                        </span>
                      )}
                    </label>

                    <label className="sm:col-span-3 flex flex-col gap-1.5">
                      <span className="font-label text-label-lg text-[#222222]">
                        Age
                      </span>
                      <input
                        type="number"
                        min="1"
                        max="120"
                        value={pax.age}
                        onChange={function (event) {
                          handlePassengerChange(index, 'age', event.target.value);
                        }}
                        placeholder="Age"
                        className="px-3.5 py-2.5 rounded-[10px] border border-[#E5E2DE] bg-white text-body-md text-[#222222] tabular-nums focus:border-[#E65313]"
                      />
                      {errors[`age_${index}`] && (
                        <span role="alert" className="text-[12.5px] text-[#E40014] font-medium">
                          {errors[`age_${index}`]}
                        </span>
                      )}
                    </label>

                    <label className="sm:col-span-3 flex flex-col gap-1.5">
                      <span className="font-label text-label-lg text-[#222222]">
                        Gender
                      </span>
                      <select
                        value={pax.gender}
                        onChange={function (event) {
                          handlePassengerChange(index, 'gender', event.target.value);
                        }}
                        className="px-3.5 py-2.5 rounded-[10px] border border-[#E5E2DE] bg-white text-body-md text-[#222222] focus:border-[#E65313]"
                      >
                        <option value="">Select gender</option>
                        <option value="Male">Male</option>
                        <option value="Female">Female</option>
                        <option value="Other">Other</option>
                      </select>
                      {errors[`gender_${index}`] && (
                        <span role="alert" className="text-[12.5px] text-[#E40014] font-medium">
                          {errors[`gender_${index}`]}
                        </span>
                      )}
                    </label>
                  </div>
                </section>
              );
            })}

            {/* Separate Contact Details Section */}
            <section className="bg-white rounded-[12px] border border-[#E5E2DE] shadow-sm p-5 sm:p-6 flex flex-col gap-4">
              <header className="pb-3 border-b border-[#E5E2DE]">
                <h2 className="font-headline text-headline-md text-[#222222]">
                  Contact Information
                </h2>
                <p className="font-body text-body-md text-[#68717E] mt-0.5">
                  Booking confirmation and boarding updates will be sent here.
                </p>
              </header>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-label-lg text-[#222222]">
                    Mobile Number
                  </span>
                  <input
                    type="tel"
                    inputMode="numeric"
                    maxLength={10}
                    value={mobileNumber}
                    onChange={function (event) {
                      setMobileNumber(event.target.value);
                      if (errors.mobile) {
                        const nextErrors = { ...errors };
                        delete nextErrors.mobile;
                        setErrors(nextErrors);
                      }
                      setFormBannerError('');
                    }}
                    placeholder="10-digit mobile number"
                    className="px-3.5 py-2.5 rounded-[10px] border border-[#E5E2DE] bg-white text-body-md text-[#222222] tabular-nums focus:border-[#E65313]"
                  />
                  {errors.mobile && (
                    <span role="alert" className="text-[12.5px] text-[#E40014] font-medium">
                      {errors.mobile}
                    </span>
                  )}
                </label>

                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-label-lg text-[#222222]">
                    Email Address
                  </span>
                  <input
                    type="email"
                    value={emailAddress}
                    onChange={function (event) {
                      setEmailAddress(event.target.value);
                      if (errors.email) {
                        const nextErrors = { ...errors };
                        delete nextErrors.email;
                        setErrors(nextErrors);
                      }
                      setFormBannerError('');
                    }}
                    placeholder="you@example.in"
                    className="px-3.5 py-2.5 rounded-[10px] border border-[#E5E2DE] bg-white text-body-md text-[#222222] focus:border-[#E65313]"
                  />
                  {errors.email && (
                    <span role="alert" className="text-[12.5px] text-[#E40014] font-medium">
                      {errors.email}
                    </span>
                  )}
                </label>
              </div>
            </section>

            {formBannerError && (
              <div
                role="alert"
                className="px-4 py-3 rounded-[10px] bg-[#FEF2F2] text-[#991B1B] border border-[#FECACA] font-label text-label-sm"
              >
                {formBannerError}
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3">
              <Link
                to={ROUTES.BOARDING_DROPPING}
                className="px-5 py-2.5 rounded-[10px] border border-[#E5E2DE] bg-white text-[#222222] font-label text-label-lg hover:border-[#E65313] transition-colors"
              >
                Change Boarding / Dropping
              </Link>
              <button
                type="submit"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3 rounded-[10px] bg-[#E65313] text-white font-label text-label-lg shadow-sm hover:bg-[#D94A0D] transition-all duration-200"
              >
                <span>Continue</span>
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  arrow_forward
                </span>
              </button>
            </div>
          </form>

          {/* Right: Booking Summary Panel */}
          <aside className="lg:col-span-4 lg:sticky lg:top-24">
            <article className="bg-white rounded-[12px] border border-[#E5E2DE] shadow-sm p-6 flex flex-col gap-5">
              <header className="pb-3 border-b border-[#E5E2DE]">
                <h2 className="font-headline text-headline-md text-[#222222]">
                  Booking Summary
                </h2>
                <p className="font-body text-body-md text-[#68717E] mt-0.5">
                  {bus.operatorName} • {bus.busType}
                </p>
              </header>

              <div className="flex flex-col gap-3 text-body-md">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[#68717E]">Passengers</span>
                  <span className="font-semibold text-[#222222] tabular-nums">
                    {passengers.length}
                  </span>
                </div>

                <div className="flex items-start justify-between gap-2">
                  <span className="text-[#68717E]">Selected Seats</span>
                  <span className="font-mono text-mono-md text-[#E65313] text-right">
                    {selectedSeatNumbers.join(', ')}
                  </span>
                </div>

                <div className="flex items-start justify-between gap-2">
                  <span className="text-[#68717E]">Boarding Point</span>
                  <span className="font-medium text-[#222222] text-right">
                    {boardingPoint}
                  </span>
                </div>

                <div className="flex items-start justify-between gap-2">
                  <span className="text-[#68717E]">Dropping Point</span>
                  <span className="font-medium text-[#222222] text-right">
                    {droppingPoint}
                  </span>
                </div>

                <hr className="border-[#E5E2DE]" />

                <div className="flex items-center justify-between">
                  <span className="text-[#68717E]">Base Ticket Amount</span>
                  <span className="font-medium text-[#222222] tabular-nums">
                    ₹{baseTicketAmount.toLocaleString('en-IN')}
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-[#68717E]">Service Fee (5%)</span>
                  <span className="font-medium text-[#222222] tabular-nums">
                    ₹{serviceCharge.toLocaleString('en-IN')}
                  </span>
                </div>

                <hr className="border-[#E5E2DE]" />

                <div className="flex items-center justify-between">
                  <span className="font-title text-title-md text-[#222222]">
                    Total Amount
                  </span>
                  <span className="font-headline text-headline-md text-[#E65313] tabular-nums">
                    ₹{totalAmount.toLocaleString('en-IN')}
                  </span>
                </div>
              </div>
            </article>
          </aside>
        </div>
      </div>
    </div>
  );
}

export default PassengerDetailsPage;
