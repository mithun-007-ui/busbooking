import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ROUTES } from '../constants/routes';
import { MAX_SEATS_PER_BOOKING, useBooking } from '../context/BookingContext';
import { useData } from '../context/DataContext';

// Simple helper to decide whether a bus uses a Sleeper or Seater layout
function getLayoutCategory(bus) {
  if (!bus) return 'Sleeper';
  if (bus.seatCategory === 'Seater') return 'Seater';
  const typeText = (bus.busType || '').toLowerCase();
  if (typeText.includes('seater') || typeText.includes('semi-sleeper')) {
    return 'Seater';
  }
  return 'Sleeper';
}

// Simple helper to calculate the price for an individual seat
function getSeatPrice(seatCode, basePrice, layoutType) {
  if (layoutType === 'Sleeper' && seatCode.startsWith('U')) {
    return Math.max(200, basePrice - 50);
  }
  return basePrice;
}

function SeatSelectionPage() {
  const { busId } = useParams();
  const { buses } = useData();
  const {
    bookingDraft,
    selectBusForBooking,
    setSelectedSeatsList,
  } = useBooking();
  const navigate = useNavigate();

  // Find the selected bus from the central dataset using busId from the URL
  const bus =
    buses.find(function (item) {
      return item.id === busId;
    }) ||
    bookingDraft.selectedBus ||
    buses[0];

  const layoutType = getLayoutCategory(bus);

  const [selectedCodes, setSelectedCodes] = useState(function () {
    if (
      bus &&
      bookingDraft.selectedBusId === bus.id &&
      bookingDraft.selectedSeats &&
      bookingDraft.selectedSeats.length > 0
    ) {
      return bookingDraft.selectedSeats.map(function (seat) {
        return seat.id || seat.seatNumber;
      });
    }
    return [];
  });

  const [limitNotice, setLimitNotice] = useState('');

  // Keep BookingContext synced when the user opens a different bus
  useEffect(
    function () {
      if (!bus) return;

      if (bookingDraft.selectedBusId !== bus.id) {
        setSelectedCodes([]);
        setLimitNotice('');
        selectBusForBooking(
          bus,
          bookingDraft.journeyDate,
          bookingDraft.searchFrom,
          bookingDraft.searchTo
        );
      }
    },
    [bus]
  );

  if (!bus) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#FFFFFF] p-8">
        <div className="bg-white rounded-[12px] border border-[#E5E2DE] shadow-sm p-8 text-center flex flex-col gap-3">
          <h1 className="font-headline text-headline-md text-[#222222]">
            Bus not found
          </h1>
          <Link
            to={ROUTES.SEARCH}
            className="px-5 py-2.5 rounded-[10px] bg-[#E65313] text-white font-label text-label-lg hover:bg-[#D94A0D] transition-colors"
          >
            Back to Search
          </Link>
        </div>
      </div>
    );
  }

  const occupiedSeats = bus.bookedSeats || ['L1', 'L4', 'U3', 'U6', 'S2', 'S5'];
  const femaleReservedSeats = bus.ladiesSeats || ['L3', 'U2', 'S3', 'S4'];
  const basePrice = bus.price || 850;
  const journeyDate = bookingDraft.journeyDate || 'Upcoming';

  // Select or deselect a seat when clicked
  function handleSeatClick(seatCode) {
    if (occupiedSeats.includes(seatCode)) {
      return;
    }

    setLimitNotice('');

    // Deselect if already selected
    if (selectedCodes.includes(seatCode)) {
      const updated = selectedCodes.filter(function (code) {
        return code !== seatCode;
      });
      setSelectedCodes(updated);
      return;
    }

    // Prevent selecting more than 6 seats
    if (selectedCodes.length >= MAX_SEATS_PER_BOOKING) {
      setLimitNotice(
        `Maximum limit reached: You can select up to ${MAX_SEATS_PER_BOOKING} seats per booking.`
      );
      return;
    }

    setSelectedCodes([...selectedCodes, seatCode]);
  }

  // Build selected seat objects with individual prices
  const selectedSeatDetails = selectedCodes.map(function (code) {
    return {
      id: code,
      seatNumber: code,
      price: getSeatPrice(code, basePrice, layoutType),
      isLadies: femaleReservedSeats.includes(code),
    };
  });

  // Calculate total ticket amount dynamically
  let totalTicketAmount = 0;
  selectedSeatDetails.forEach(function (seat) {
    totalTicketAmount = totalTicketAmount + seat.price;
  });

  function handleContinue() {
    if (selectedSeatDetails.length === 0) {
      return;
    }

    selectBusForBooking(
      bus,
      bookingDraft.journeyDate,
      bookingDraft.searchFrom,
      bookingDraft.searchTo
    );
    setSelectedSeatsList(selectedSeatDetails);
    navigate(ROUTES.BOARDING_DROPPING);
  }

  // Render a single seat or horizontal sleeper berth button
  function renderSeatButton(seatCode, isSleeper) {
    const isOccupied = occupiedSeats.includes(seatCode);
    const isFemaleReserved = femaleReservedSeats.includes(seatCode);
    const isSelected = selectedCodes.includes(seatCode);

    let stateClasses =
      'bg-white text-[#222222] border border-[#9CA3AF] hover:border-[#E65313] hover:bg-[#FFF3F0]';

    if (isOccupied) {
      stateClasses =
        'bg-[#D1D5DB] text-[#68717E] border border-[#D1D5DB] cursor-not-allowed';
    } else if (isSelected) {
      stateClasses =
        'bg-[#E65313] text-white border border-[#E65313] shadow-sm';
    } else if (isFemaleReserved) {
      stateClasses =
        'bg-[#FCE7F3] text-[#9D174D] border border-[#F9A8D4] hover:bg-[#FBCFE8]';
    }

    // Horizontal sleeper berth layout
    if (isSleeper) {
      return (
        <button
          key={seatCode}
          type="button"
          disabled={isOccupied}
          onClick={function () {
            handleSeatClick(seatCode);
          }}
          aria-label={`Berth ${seatCode} ${
            isOccupied
              ? 'Occupied'
              : isSelected
                ? 'Selected'
                : isFemaleReserved
                  ? 'Female Reserved'
                  : 'Available'
          }`}
          className={`relative h-12 w-full rounded-[8px] px-2.5 flex items-center justify-between font-mono text-[12px] font-semibold transition-colors duration-200 ${stateClasses}`}
        >
          <span>{seatCode}</span>
          {/* Subtle pillow indicator on the right end of the horizontal berth */}
          <span
            className={`w-2.5 h-6 rounded-[3px] ${
              isSelected
                ? 'bg-white/40'
                : isOccupied
                  ? 'bg-[#9CA3AF]/40'
                  : 'bg-[#E5E2DE]'
            }`}
            aria-hidden="true"
          />
        </button>
      );
    }

    // Individual seater seat layout with subtle top headrest indicator
    return (
      <button
        key={seatCode}
        type="button"
        disabled={isOccupied}
        onClick={function () {
          handleSeatClick(seatCode);
        }}
        aria-label={`Seat ${seatCode} ${
          isOccupied
            ? 'Occupied'
            : isSelected
              ? 'Selected'
              : isFemaleReserved
                ? 'Female Reserved'
                : 'Available'
        }`}
        className={`relative h-12 w-full rounded-[8px] pt-1.5 flex flex-col items-center justify-center font-mono text-[12px] font-semibold transition-colors duration-200 ${stateClasses}`}
      >
        {/* Subtle headrest bar at the top of the seat */}
        <span
          className={`w-6 h-1 rounded-full mb-1 ${
            isSelected
              ? 'bg-white/50'
              : isOccupied
                ? 'bg-[#9CA3AF]/50'
                : isFemaleReserved
                  ? 'bg-[#F472B6]/50'
                  : 'bg-[#D5D0CA]'
          }`}
          aria-hidden="true"
        />
        <span>{seatCode}</span>
      </button>
    );
  }

  // Clean 2+1 Sleeper row using a grid (Berth, Berth, Aisle, Berth)
  function renderSleeperRows(deckPrefix) {
    const rows = [1, 2, 3, 4, 5];

    return rows.map(function (rowNumber) {
      const berth1 = `${deckPrefix}${rowNumber * 2 - 1}`;
      const berth2 = `${deckPrefix}${rowNumber * 2}`;
      const berth3 = `${deckPrefix}${rowNumber + 10}`;

      return (
        <div
          key={rowNumber}
          className="grid grid-cols-[1fr_1fr_24px_1fr] gap-2 items-center"
        >
          {renderSeatButton(berth1, true)}
          {renderSeatButton(berth2, true)}
          <div className="text-center text-[10px] text-[#68717E]" aria-hidden="true">
            •
          </div>
          {renderSeatButton(berth3, true)}
        </div>
      );
    });
  }

  // Clean 2+2 Seater rows with center aisle
  function renderSeaterRows() {
    const rows = [1, 2, 3, 4, 5, 6, 7, 8];

    return rows.map(function (rowNumber) {
      const s1 = `S${rowNumber * 4 - 3}`;
      const s2 = `S${rowNumber * 4 - 2}`;
      const s3 = `S${rowNumber * 4 - 1}`;
      const s4 = `S${rowNumber * 4}`;

      return (
        <div
          key={rowNumber}
          className="grid grid-cols-[1fr_1fr_28px_1fr_1fr] gap-2 items-center"
        >
          {renderSeatButton(s1, false)}
          {renderSeatButton(s2, false)}
          <div className="h-full flex items-center justify-center" aria-hidden="true">
            <span className="h-4 w-[1px] bg-[#E5E2DE]" />
          </div>
          {renderSeatButton(s3, false)}
          {renderSeatButton(s4, false)}
        </div>
      );
    });
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#FFFFFF] text-[#222222] font-body">
      {/* Top Contextual Header */}
      <header className="sticky top-0 z-40 bg-white border-b border-[#E5E2DE] shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link
              to={ROUTES.SEARCH}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[10px] bg-[#FBF5EF] border border-[#E5E2DE] hover:border-[#E65313] font-label text-label-sm text-[#222222] transition-colors"
            >
              <span className="material-symbols-outlined text-[18px]">
                arrow_back
              </span>
              <span>Back to Buses</span>
            </Link>
            <h1 className="hidden sm:block font-title text-title-md text-[#222222]">
              Bus Details &amp; Seat Selection
            </h1>
          </div>

          <div className="hidden sm:flex items-center gap-2 font-label text-label-sm text-[#68717E]">
            <span className="px-3 py-1 rounded-full bg-[#FFF3F0] text-[#E65313] font-semibold">
              1. Seats
            </span>
            <span>→</span>
            <span className="px-3 py-1 rounded-full bg-[#FBF5EF]">
              2. Passengers
            </span>
            <span>→</span>
            <span className="px-3 py-1 rounded-full bg-[#FBF5EF]">
              3. Payment
            </span>
          </div>
        </div>
      </header>

      <main className="flex-1 bg-[#FBF5EF]">
        <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 flex flex-col gap-6">
          {/* Demo Data Notice */}
          <div className="flex items-center gap-2 px-4 py-2.5 rounded-[12px] bg-white border border-[#E5E2DE] text-[#68717E] text-[13px]">
            <span
              className="material-symbols-outlined text-[#E65313] text-[18px] shrink-0"
              aria-hidden="true"
            >
              info
            </span>
            <span>
              <strong className="text-[#222222] font-semibold">Demo Data:</strong>{' '}
              Seat availability and ticket prices shown here are demonstration data
              for preview — not live inventory.
            </span>
          </div>

          {/* Bus Information Card */}
          <section className="bg-white rounded-[12px] border border-[#E5E2DE] shadow-sm p-5 sm:p-6">
            <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-[#E5E2DE]">
              <div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <h2 className="font-headline text-headline-md text-[#222222]">
                    {bus.operatorName}
                  </h2>
                  <span className="px-2.5 py-0.5 rounded-[8px] bg-[#FBF5EF] border border-[#E5E2DE] font-mono text-mono-md text-[#68717E]">
                    {bus.busNumber}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-[#FFF3F0] text-[#E65313] font-label text-label-sm tabular-nums">
                    {bus.rating} ★
                  </span>
                </div>
                <p className="font-body text-body-md text-[#68717E] mt-1">
                  {bus.busType}
                </p>
              </div>

              <div className="text-left sm:text-right">
                <span className="block font-label text-label-sm text-[#68717E]">
                  Starting from
                </span>
                <span className="font-headline text-headline-md text-[#E65313] tabular-nums">
                  ₹{basePrice.toLocaleString('en-IN')}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-4">
              <div>
                <span className="block font-label text-label-sm text-[#68717E]">
                  Departure
                </span>
                <p className="font-title text-title-md text-[#222222] tabular-nums">
                  {bus.departureTime}
                </p>
                <p className="font-body text-body-md text-[#68717E]">
                  {bus.from}
                </p>
              </div>

              <div>
                <span className="block font-label text-label-sm text-[#68717E]">
                  Arrival
                </span>
                <p className="font-title text-title-md text-[#222222] tabular-nums">
                  {bus.arrivalTime}
                </p>
                <p className="font-body text-body-md text-[#68717E]">
                  {bus.to}
                </p>
              </div>

              <div>
                <span className="block font-label text-label-sm text-[#68717E]">
                  Duration
                </span>
                <p className="font-title text-title-md text-[#222222] tabular-nums">
                  {bus.duration}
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
            </div>
          </section>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left: Seat Legend & Interactive Seat Map */}
            <section className="lg:col-span-8 flex flex-col gap-5">
              {/* Seat Colour Legend */}
              <div className="bg-white rounded-[12px] border border-[#E5E2DE] shadow-sm px-5 py-4 flex flex-wrap items-center justify-between gap-4">
                <div className="flex flex-wrap items-center gap-5">
                  <div className="flex items-center gap-2">
                    <span className="w-5 h-5 rounded-[6px] bg-white border border-[#9CA3AF] inline-block" />
                    <span className="font-label text-label-sm text-[#222222]">
                      Available
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-5 h-5 rounded-[6px] bg-[#E65313] inline-block" />
                    <span className="font-label text-label-sm text-[#222222]">
                      Selected
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-5 h-5 rounded-[6px] bg-[#D1D5DB] inline-block" />
                    <span className="font-label text-label-sm text-[#222222]">
                      Occupied
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-5 h-5 rounded-[6px] bg-[#FCE7F3] border border-[#F9A8D4] inline-block" />
                    <span className="font-label text-label-sm text-[#222222]">
                      Female Reserved
                    </span>
                  </div>
                </div>

                <span className="font-label text-label-sm text-[#68717E]">
                  Max {MAX_SEATS_PER_BOOKING} seats per booking
                </span>
              </div>

              {limitNotice && (
                <div
                  role="alert"
                  className="px-4 py-3 rounded-[10px] bg-[#FFFBEB] text-[#92400E] border border-[#FDE68A] font-label text-label-sm"
                >
                  {limitNotice}
                </div>
              )}

              {/* Interactive Bus Cabin Layout */}
              <div className="bg-white rounded-[12px] border border-[#E5E2DE] shadow-sm p-5 sm:p-6 overflow-x-auto">
                {layoutType === 'Sleeper' ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 min-w-[540px]">
                    {/* Lower Deck */}
                    <div className="border border-[#E5E2DE] rounded-[12px] p-4 bg-[#FBF5EF]">
                      <div className="flex items-center justify-between pb-3 mb-3 border-b border-[#E5E2DE]">
                        <span className="font-title text-title-md text-[#222222]">
                          Lower Deck
                        </span>
                        <div className="flex items-center gap-3 font-label text-label-sm text-[#68717E]">
                          <span className="inline-flex items-center gap-1">
                            <span className="material-symbols-outlined text-[16px]">
                              door_front
                            </span>
                            Entrance
                          </span>
                          <span className="inline-flex items-center gap-1 text-[#E65313]">
                            <span className="material-symbols-outlined text-[16px]">
                              sports_motorsports
                            </span>
                            Driver
                          </span>
                        </div>
                      </div>

                      <div className="flex justify-between text-[11px] font-medium text-[#68717E] mb-2 px-1">
                        <span>Window</span>
                        <span>Aisle</span>
                        <span>Window</span>
                      </div>

                      <div className="flex flex-col gap-2.5">
                        {renderSleeperRows('L')}
                      </div>

                      <div className="mt-4 pt-2 border-t border-[#E5E2DE] text-center font-label text-label-sm text-[#68717E]">
                        Rear of Coach
                      </div>
                    </div>

                    {/* Upper Deck */}
                    <div className="border border-[#E5E2DE] rounded-[12px] p-4 bg-[#FBF5EF]">
                      <div className="flex items-center justify-between pb-3 mb-3 border-b border-[#E5E2DE]">
                        <span className="font-title text-title-md text-[#222222]">
                          Upper Deck
                        </span>
                        <span className="font-label text-label-sm text-[#68717E]">
                          Front
                        </span>
                      </div>

                      <div className="flex justify-between text-[11px] font-medium text-[#68717E] mb-2 px-1">
                        <span>Window</span>
                        <span>Aisle</span>
                        <span>Window</span>
                      </div>

                      <div className="flex flex-col gap-2.5">
                        {renderSleeperRows('U')}
                      </div>

                      <div className="mt-4 pt-2 border-t border-[#E5E2DE] text-center font-label text-label-sm text-[#68717E]">
                        Rear of Coach
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="max-w-[340px] mx-auto border border-[#E5E2DE] rounded-[14px] p-4 sm:p-5 bg-[#FBF5EF]">
                    <div className="flex items-center justify-between pb-3 mb-3 border-b border-[#E5E2DE]">
                      <span className="font-title text-title-md text-[#222222]">
                        Seater Layout (2+2)
                      </span>
                      <span className="text-[11px] font-medium px-2 py-0.5 rounded-[6px] bg-white border border-[#E5E2DE] text-[#68717E]">
                        32 Seats
                      </span>
                    </div>

                    {/* Front Cabin: Entrance on left, Driver steering wheel on right */}
                    <div className="flex items-center justify-between pb-3 mb-3 border-b border-dashed border-[#D5D0CA]">
                      <span className="inline-flex items-center gap-1.5 text-[12px] font-medium text-[#68717E]">
                        <svg
                          width="15"
                          height="15"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          aria-hidden="true"
                        >
                          <path d="M13 4h3a2 2 0 0 1 2 2v14" />
                          <path d="M2 20h20" />
                          <path d="M13 4v16" />
                          <path d="M6 20V6a2 2 0 0 1 2-2h5" />
                        </svg>
                        Entrance
                      </span>
                      <span className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-[#E65313]">
                        <svg
                          width="16"
                          height="16"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          aria-hidden="true"
                        >
                          <circle cx="12" cy="12" r="9" />
                          <circle cx="12" cy="12" r="2" />
                          <path d="M12 14v7" />
                          <path d="M10 12 3.5 9.5" />
                          <path d="M14 12l6.5-2.5" />
                        </svg>
                        Driver
                      </span>
                    </div>

                    {/* Column labels aligned directly over seat columns */}
                    <div className="grid grid-cols-[1fr_1fr_28px_1fr_1fr] gap-2 text-[11px] font-medium text-[#68717E] mb-2.5 text-center">
                      <span>Window</span>
                      <span></span>
                      <span>Aisle</span>
                      <span></span>
                      <span>Window</span>
                    </div>

                    <div className="flex flex-col gap-2.5">
                      {renderSeaterRows()}
                    </div>

                    <div className="mt-4 pt-2.5 border-t border-[#E5E2DE] text-center font-label text-label-sm text-[#68717E]">
                      Rear of Coach
                    </div>
                  </div>
                )}
              </div>
            </section>

            {/* Right: Booking Summary Panel */}
            <aside className="lg:col-span-4 lg:sticky lg:top-24">
              <article className="bg-white rounded-[12px] border border-[#E5E2DE] shadow-sm p-6 flex flex-col gap-5">
                <header className="pb-3 border-b border-[#E5E2DE]">
                  <h2 className="font-headline text-headline-md text-[#222222]">
                    Booking Summary
                  </h2>
                  <p className="font-body text-body-md text-[#68717E] mt-0.5">
                    Review your journey and selected seats.
                  </p>
                </header>

                <div className="flex flex-col gap-3 text-body-md">
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-[#68717E]">Operator</span>
                    <span className="font-semibold text-[#222222] text-right">
                      {bus.operatorName}
                    </span>
                  </div>

                  <div className="flex items-start justify-between gap-2">
                    <span className="text-[#68717E]">Journey</span>
                    <span className="font-medium text-[#222222] text-right">
                      {bus.from} → {bus.to}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[#68717E]">Journey Date</span>
                    <span className="font-medium text-[#222222] tabular-nums">
                      {journeyDate}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[#68717E]">Passengers</span>
                    <span className="font-semibold text-[#222222] tabular-nums">
                      {selectedSeatDetails.length}
                    </span>
                  </div>

                  <div className="flex items-start justify-between gap-2">
                    <span className="text-[#68717E]">Selected Seats</span>
                    <span className="font-mono text-mono-md text-[#E65313] text-right">
                      {selectedCodes.length > 0
                        ? selectedCodes.join(', ')
                        : 'None selected'}
                    </span>
                  </div>

                  {/* Individual Seat Price Breakdown */}
                  {selectedSeatDetails.length > 0 && (
                    <div className="rounded-[10px] bg-[#FBF5EF] border border-[#E5E2DE] p-3 flex flex-col gap-1.5">
                      <span className="font-label text-label-sm text-[#68717E]">
                        Seat Fare Breakdown
                      </span>
                      {selectedSeatDetails.map(function (seat) {
                        return (
                          <div
                            key={seat.id}
                            className="flex items-center justify-between text-[13px]"
                          >
                            <span className="font-mono font-medium text-[#222222]">
                              Seat {seat.seatNumber}
                            </span>
                            <span className="font-medium text-[#222222] tabular-nums">
                              ₹{seat.price.toLocaleString('en-IN')}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  <hr className="border-[#E5E2DE]" />

                  <div className="flex items-center justify-between">
                    <span className="font-title text-title-md text-[#222222]">
                      Total Amount
                    </span>
                    <span className="font-headline text-headline-md text-[#E65313] tabular-nums">
                      ₹{totalTicketAmount.toLocaleString('en-IN')}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  disabled={selectedCodes.length === 0}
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
      </main>
    </div>
  );
}

export default SeatSelectionPage;
