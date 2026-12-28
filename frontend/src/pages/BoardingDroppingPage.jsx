import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ROUTES, getSeatSelectionPath } from '../constants/routes';
import { useBooking } from '../context/BookingContext';
import { useData } from '../context/DataContext';

// Helper to ensure every bus shows at least a couple of realistic boarding points
function getBoardingPointsForBus(bus) {
  const existing = bus.boardingPoints || [];
  if (existing.length >= 2) {
    return existing;
  }

  const city = bus.from || 'City';
  const baseTime = bus.departureTime || '21:00';
  const fallbackExtra = {
    name: `${city} Bypass Junction`,
    address: `Main Highway Pickup Point, ${city}`,
    time: baseTime,
  };

  if (existing.length === 1) {
    const first = existing[0];
    return [
      {
        name: first.name,
        address: first.address || `${first.landmark || 'Main Bus Bay'}, ${city}`,
        time: first.time || baseTime,
      },
      fallbackExtra,
    ];
  }

  return [
    {
      name: `${city} Central Bus Stand`,
      address: `Platform 2, Main Terminal, ${city}`,
      time: baseTime,
    },
    fallbackExtra,
  ];
}

// Helper to ensure every bus shows at least a couple of realistic dropping points
function getDroppingPointsForBus(bus) {
  const existing = bus.droppingPoints || [];
  if (existing.length >= 2) {
    return existing;
  }

  const city = bus.to || 'City';
  const baseTime = bus.arrivalTime || '06:00';
  const fallbackExtra = {
    name: `${city} Outer Ring Road`,
    address: `Highway Drop Point, ${city}`,
    time: baseTime,
  };

  if (existing.length === 1) {
    const first = existing[0];
    return [
      {
        name: first.name,
        address: first.address || `${first.landmark || 'Arrival Bay'}, ${city}`,
        time: first.time || baseTime,
      },
      fallbackExtra,
    ];
  }

  return [
    {
      name: `${city} Main Bus Terminal`,
      address: `Arrival Gate 1, ${city}`,
      time: baseTime,
    },
    fallbackExtra,
  ];
}

function BoardingDroppingPage() {
  const { bookingDraft, setBoardingAndDropping } = useBooking();
  const { buses } = useData();
  const navigate = useNavigate();

  // Reuse the selected bus from BookingContext or look it up by ID
  const bus =
    bookingDraft.selectedBus ||
    buses.find(function (item) {
      return item.id === bookingDraft.selectedBusId;
    });

  const selectedSeats = bookingDraft.selectedSeats || [];

  const [selectedBoarding, setSelectedBoarding] = useState(
    bookingDraft.boardingPoint || ''
  );
  const [selectedDropping, setSelectedDropping] = useState(
    bookingDraft.droppingPoint || ''
  );
  const [errorMessage, setErrorMessage] = useState('');

  // If the user opened this page without selecting a bus or seats, guide them back
  if (!bus || selectedSeats.length === 0) {
    return (
      <div className="flex-1 bg-[#FBF5EF] flex items-center justify-center p-6">
        <div className="bg-white rounded-[12px] border border-[#E5E2DE] shadow-sm p-8 max-w-md w-full text-center flex flex-col gap-4">
          <h1 className="font-headline text-headline-md text-[#222222]">
            No Seats Selected
          </h1>
          <p className="font-body text-body-md text-[#68717E]">
            Please select a bus and choose your seats before picking boarding and
            dropping points.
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

  const boardingList = getBoardingPointsForBus(bus);
  const droppingList = getDroppingPointsForBus(bus);
  const journeyDate = bookingDraft.journeyDate || 'Upcoming';

  const selectedSeatNumbers = selectedSeats.map(function (seat) {
    return seat.seatNumber || seat.id;
  });

  // it is calculate total ticket price dynamically from selected seats
  let totalTicketPrice = 0;
  selectedSeats.forEach(function (seat) {
    totalTicketPrice = totalTicketPrice + (seat.price || bus.price || 0);
  });

  const canContinue = selectedBoarding !== '' && selectedDropping !== '';

  function handleSelectBoarding(pointLabel) {
    setSelectedBoarding(pointLabel);
    setErrorMessage('');
  }

  function handleSelectDropping(pointLabel) {
    setSelectedDropping(pointLabel);
    setErrorMessage('');
  }

  function handleContinue() {
    if (!selectedBoarding && !selectedDropping) {
      setErrorMessage('Please select both a boarding point and a dropping point.');
      return;
    }
    if (!selectedBoarding) {
      setErrorMessage('Please select a boarding point to continue.');
      return;
    }
    if (!selectedDropping) {
      setErrorMessage('Please select a dropping point to continue.');
      return;
    }

    setBoardingAndDropping(selectedBoarding, selectedDropping);
    navigate(ROUTES.PASSENGER_DETAILS);
  }

  return (
    <div className="flex-1 bg-[#FBF5EF] text-[#222222] font-body">
      <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 flex flex-col gap-6">
        {/* Top Navigation & Progress Stepper */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Link
            to={getSeatSelectionPath(bus.id)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[10px] bg-white border border-[#E5E2DE] hover:border-[#E65313] font-label text-label-sm text-[#222222] transition-colors"
          >
            <span className="material-symbols-outlined text-[18px]">
              arrow_back
            </span>
            <span>Back to Seats</span>
          </Link>

          <div className="flex flex-wrap items-center gap-2 font-label text-label-sm text-[#68717E]">
            <span className="px-3 py-1 rounded-full bg-white border border-[#E5E2DE]">
              1. Seats
            </span>
            <span>→</span>
            <span className="px-3 py-1 rounded-full bg-[#FFF3F0] text-[#E65313] font-semibold border border-[#E65313]/30">
              2. Boarding &amp; Dropping
            </span>
            <span>→</span>
            <span className="px-3 py-1 rounded-full bg-white border border-[#E5E2DE]">
              3. Passenger Details
            </span>
          </div>
        </div>

        {/* Journey Information Header Card */}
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
            <span className="px-3 py-1 rounded-full bg-[#FFF3F0] text-[#E65313] font-label text-label-sm">
              {selectedSeats.length}{' '}
              {selectedSeats.length === 1 ? 'Passenger' : 'Passengers'}
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-4">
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
                Selected Seats
              </span>
              <p className="font-mono text-mono-md font-semibold text-[#E65313]">
                {selectedSeatNumbers.join(', ')}
              </p>
            </div>
          </div>
        </section>

        {/* Helpful Prompt / Validation Message */}
        {!canContinue && (
          <div className="flex items-center gap-2 px-4 py-3 rounded-[10px] bg-[#FFF3F0] border border-[#E65313]/30 text-[#222222] text-[13.5px]">
            <span
              className="material-symbols-outlined text-[#E65313] text-[18px] shrink-0"
              aria-hidden="true"
            >
              location_on
            </span>
            <span>
              Please select <strong>one boarding point</strong> and{' '}
              <strong>one dropping point</strong> below to continue.
            </span>
          </div>
        )}

        {errorMessage && (
          <div
            role="alert"
            className="px-4 py-3 rounded-[10px] bg-[#FEF2F2] text-[#991B1B] border border-[#FECACA] font-label text-label-sm"
          >
            {errorMessage}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left: Boarding & Dropping Point Sections */}
          <div className="lg:col-span-8 flex flex-col gap-6">
            {/* Boarding Point Selection Section */}
            <section className="bg-white rounded-[12px] border border-[#E5E2DE] shadow-sm p-5 sm:p-6">
              <div className="pb-3 mb-4 border-b border-[#E5E2DE]">
                <h2 className="font-headline text-headline-md text-[#222222]">
                  1. Select Boarding Point
                </h2>
                <p className="font-body text-body-md text-[#68717E] mt-0.5">
                  Choose where you will board the bus in {bus.from}.
                </p>
              </div>

              <div className="flex flex-col gap-3">
                {boardingList.map(function (point) {
                  const pointValue = `${point.name} (${point.time})`;
                  const isSelected = selectedBoarding === pointValue;
                  const fullAddress =
                    point.address ||
                    `${point.landmark || 'Main Boarding Point'}, ${bus.from}`;

                  return (
                    <label
                      key={pointValue}
                      className={`flex items-start gap-3.5 p-4 rounded-[10px] border cursor-pointer transition-colors duration-200 ${isSelected
                          ? 'bg-[#FFF3F0] border-[#E65313]'
                          : 'bg-white border-[#E5E2DE] hover:border-[#E65313]/50 hover:bg-[#FBF5EF]/60'
                        }`}
                    >
                      <input
                        type="radio"
                        name="boardingPoint"
                        value={pointValue}
                        checked={isSelected}
                        onChange={function () {
                          handleSelectBoarding(pointValue);
                        }}
                        className="mt-1 w-4 h-4 accent-[#E65313] cursor-pointer"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span
                            className={`font-title text-title-md ${isSelected ? 'text-[#E65313]' : 'text-[#222222]'
                              }`}
                          >
                            {point.name}
                          </span>
                          <span className="font-mono text-mono-md font-semibold text-[#222222] tabular-nums">
                            {point.time}
                          </span>
                        </div>
                        <p className="font-body text-body-md text-[#68717E] mt-0.5">
                          {fullAddress}
                        </p>
                      </div>
                    </label>
                  );
                })}
              </div>
            </section>

            {/* Dropping Point Selection Section */}
            <section className="bg-white rounded-[12px] border border-[#E5E2DE] shadow-sm p-5 sm:p-6">
              <div className="pb-3 mb-4 border-b border-[#E5E2DE]">
                <h2 className="font-headline text-headline-md text-[#222222]">
                  2. Select Dropping Point
                </h2>
                <p className="font-body text-body-md text-[#68717E] mt-0.5">
                  Choose where you would like to get down in {bus.to}.
                </p>
              </div>

              <div className="flex flex-col gap-3">
                {droppingList.map(function (point) {
                  const pointValue = `${point.name} (${point.time})`;
                  const isSelected = selectedDropping === pointValue;
                  const fullAddress =
                    point.address ||
                    `${point.landmark || 'Main Dropping Point'}, ${bus.to}`;

                  return (
                    <label
                      key={pointValue}
                      className={`flex items-start gap-3.5 p-4 rounded-[10px] border cursor-pointer transition-colors duration-200 ${isSelected
                          ? 'bg-[#FFF3F0] border-[#E65313]'
                          : 'bg-white border-[#E5E2DE] hover:border-[#E65313]/50 hover:bg-[#FBF5EF]/60'
                        }`}
                    >
                      <input
                        type="radio"
                        name="droppingPoint"
                        value={pointValue}
                        checked={isSelected}
                        onChange={function () {
                          handleSelectDropping(pointValue);
                        }}
                        className="mt-1 w-4 h-4 accent-[#E65313] cursor-pointer"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span
                            className={`font-title text-title-md ${isSelected ? 'text-[#E65313]' : 'text-[#222222]'
                              }`}
                          >
                            {point.name}
                          </span>
                          <span className="font-mono text-mono-md font-semibold text-[#222222] tabular-nums">
                            {point.time}
                          </span>
                        </div>
                        <p className="font-body text-body-md text-[#68717E] mt-0.5">
                          {fullAddress}
                        </p>
                      </div>
                    </label>
                  );
                })}
              </div>
            </section>
          </div>

          {/* Right: Booking Summary Card */}
          <aside className="lg:col-span-4 lg:sticky lg:top-24">
            <article className="bg-white rounded-[12px] border border-[#E5E2DE] shadow-sm p-6 flex flex-col gap-5">
              <header className="pb-3 border-b border-[#E5E2DE]">
                <h2 className="font-headline text-headline-md text-[#222222]">
                  Booking Summary
                </h2>
                <p className="font-body text-body-md text-[#68717E] mt-0.5">
                  Confirm your pickup and drop points.
                </p>
              </header>

              <div className="flex flex-col gap-3 text-body-md">
                <div className="flex items-start justify-between gap-2">
                  <span className="text-[#68717E]">Selected Bus</span>
                  <span className="font-semibold text-[#222222] text-right">
                    {bus.operatorName}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-2">
                  <span className="text-[#68717E]">Journey Date</span>
                  <span className="font-medium text-[#222222] tabular-nums">
                    {journeyDate}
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
                  <span
                    className={`text-right font-medium ${selectedBoarding ? 'text-[#222222]' : 'text-[#68717E]'
                      }`}
                  >
                    {selectedBoarding || 'Not selected'}
                  </span>
                </div>

                <div className="flex items-start justify-between gap-2">
                  <span className="text-[#68717E]">Dropping Point</span>
                  <span
                    className={`text-right font-medium ${selectedDropping ? 'text-[#222222]' : 'text-[#68717E]'
                      }`}
                  >
                    {selectedDropping || 'Not selected'}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-2">
                  <span className="text-[#68717E]">Passengers</span>
                  <span className="font-semibold text-[#222222] tabular-nums">
                    {selectedSeats.length}
                  </span>
                </div>

                <hr className="border-[#E5E2DE]" />

                <div className="flex items-center justify-between">
                  <span className="font-title text-title-md text-[#222222]">
                    Total Ticket Price
                  </span>
                  <span className="font-headline text-headline-md text-[#E65313] tabular-nums">
                    ₹{totalTicketPrice.toLocaleString('en-IN')}
                  </span>
                </div>
              </div>

              <button
                type="button"
                disabled={!canContinue}
                onClick={handleContinue}
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-[10px] bg-[#E65313] text-white font-label text-label-lg shadow-sm hover:bg-[#D94A0D] transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <span>Continue</span>
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  arrow_forward
                </span>
              </button>
            </article>
          </aside>
        </div>
      </div>
    </div>
  );
}

export default BoardingDroppingPage;
