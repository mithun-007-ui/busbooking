import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import heroCoachImg from '../assets/images/image_1.png';
import imgMumbaiPune from '../assets/images/image_2.png';
import imgBlrHyd from '../assets/images/image_3.png';
import imgDelJpr from '../assets/images/image_4.png';
import imgChnPdy from '../assets/images/image_5.png';
import LocationDropdown from '../components/home/LocationDropdown';
import { ROUTES } from '../constants/routes';
import { useBooking } from '../context/BookingContext';
import { useData } from '../context/DataContext';
import { getStoredOffers } from '../data/offersData';
import {
  STITCH_CITY_STOPS,
  getDestinationStopsForSource,
  normalizeCityName,
} from '../data/stopsData';

const POPULAR_CARDS = [
  {
    title: 'Mumbai to Pune',
    meta: '3h 30m • 58 daily buses',
    price: 480,
    from: 'Mumbai — Borivali East',
    to: 'Pune — Wakad Flyover',
    image: imgMumbaiPune,
    alt: 'Mumbai to Pune expressway',
  },
  {
    title: 'Bengaluru to Hyderabad',
    meta: '8h 45m • 42 daily buses',
    price: 890,
    from: 'Bengaluru — Majestic',
    to: 'Hyderabad — Miyapur',
    image: imgBlrHyd,
    alt: 'Bengaluru to Hyderabad',
  },
  {
    title: 'Delhi to Jaipur',
    meta: '5h 15m • 36 daily buses',
    price: 620,
    from: 'Delhi — Kashmere Gate',
    to: 'Jaipur — Sindhi Camp',
    image: imgDelJpr,
    alt: 'Delhi to Jaipur',
  },
  {
    title: 'Chennai to Pondicherry',
    meta: '3h 40m • 29 daily buses',
    price: 420,
    from: 'Chennai — Koyambedu',
    to: 'Pondicherry — Main Stand',
    image: imgChnPdy,
    alt: 'Chennai to Pondicherry',
  },
];

function getDateOffset(days) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().split('T')[0];
}

function HomePage() {
  const todayStr = getDateOffset(0);
  const [fromCity, setFromCity] = useState('Coimbatore — Gandhipuram Terminal');
  const [toCity, setToCity] = useState('Chennai — Koyambedu Omni Bus Stand');
  const [journeyDate, setJourneyDate] = useState(getDateOffset(1));
  const [activeQuickDate, setActiveQuickDate] = useState(1);
  const [errorMessage, setErrorMessage] = useState('');

  const { bookingDraft, setSearchCriteria, setSelectedCouponCode } = useBooking();
  const { routes: backendRoutes } = useData();
  const navigate = useNavigate();
  const [offerNotice, setOfferNotice] = useState('');

  const topFiveOffers = getStoredOffers()
    .filter(function (o) {
      return !o.status || o.status === 'Active';
    })
    .slice(0, 5);

  function handleSelectHomeOffer(offerCode) {
    setSelectedCouponCode(offerCode);
    const hasBooking =
      Boolean(bookingDraft.selectedBusId) &&
      Array.isArray(bookingDraft.selectedSeats) &&
      bookingDraft.selectedSeats.length > 0;

    if (hasBooking) {
      navigate(ROUTES.BOOKING_SUMMARY);
      return;
    }

    setOfferNotice(
      `Coupon ${offerCode} selected! Search and choose a bus to apply it at checkout.`
    );
  }

  // Build source and destination dropdown options from backend routes when loaded
  const backendSourceOptions = [];
  if (Array.isArray(backendRoutes) && backendRoutes.length > 0) {
    backendRoutes.forEach(function (route) {
      if (route.status && route.status !== 'Active') return;
      const points =
        Array.isArray(route.boardingPoints) && route.boardingPoints.length > 0
          ? route.boardingPoints
          : ['Central'];
      points.forEach(function (point) {
        const label = `${route.from} — ${point}`;
        if (!backendSourceOptions.includes(label)) {
          backendSourceOptions.push(label);
        }
      });
    });
  }

  const sourceOptions =
    backendSourceOptions.length > 0 ? backendSourceOptions : STITCH_CITY_STOPS;

  function getConnectedDestinationOptions(sourceValue) {
    if (Array.isArray(backendRoutes) && backendRoutes.length > 0) {
      const sourceCity = normalizeCityName(sourceValue);
      const list = [];
      backendRoutes.forEach(function (route) {
        if (route.status && route.status !== 'Active') return;
        if (sourceCity && normalizeCityName(route.from) !== sourceCity) return;
        const points =
          Array.isArray(route.droppingPoints) && route.droppingPoints.length > 0
            ? route.droppingPoints
            : ['Central'];
        points.forEach(function (point) {
          const label = `${route.to} — ${point}`;
          if (!list.includes(label)) {
            list.push(label);
          }
        });
      });
      if (list.length > 0) return list;
    }
    return getDestinationStopsForSource(sourceValue);
  }

  const destinationOptions = getConnectedDestinationOptions(fromCity);

  function handleFromSelect(selectedFrom) {
    setFromCity(selectedFrom);
    setErrorMessage('');

    // Update destination if it matches the new source or is not on a connected route
    const nextDestinations = getConnectedDestinationOptions(selectedFrom);
    const isStillValid = nextDestinations.some(function (stop) {
      return normalizeCityName(stop) === normalizeCityName(toCity);
    });

    if (toCity && !isStillValid) {
      setToCity('');
    }
  }

  function handleToSelect(selectedTo) {
    setToCity(selectedTo);
    setErrorMessage('');
  }

  function handleSwap() {
    if (!fromCity && !toCity) return;
    const temp = fromCity;
    setFromCity(toCity);
    setToCity(temp);
    setErrorMessage('');
  }

  function handleQuickDate(days) {
    setJourneyDate(getDateOffset(days));
    setActiveQuickDate(days);
    setErrorMessage('');
  }

  function handleSearchSubmit(event) {
    event.preventDefault();
    const cleanFrom = fromCity.trim();
    const cleanTo = toCity.trim();

    if (!cleanFrom || !cleanTo) {
      setErrorMessage('Please select both an origin and a destination city.');
      return;
    }

    const fromMain = cleanFrom.split('—')[0].trim().toLowerCase();
    const toMain = cleanTo.split('—')[0].trim().toLowerCase();

    if (cleanFrom.toLowerCase() === cleanTo.toLowerCase() || fromMain === toMain) {
      setErrorMessage(
        'Origin and destination cannot be the same. Please choose a different arrival city.'
      );
      return;
    }

    if (!journeyDate) {
      setErrorMessage('Please choose a valid journey date.');
      return;
    }

    setErrorMessage('');
    setSearchCriteria(cleanFrom, cleanTo, journeyDate);
    navigate(ROUTES.SEARCH);
  }

  function handleRouteShortcut(route) {
    setSearchCriteria(route.from, route.to, journeyDate);
    navigate(ROUTES.SEARCH);
  }

  return (
    <div className="flex-1">
      {/* Hero Section */}
      <section className="relative bg-section-pink text-main-text border-b border-border-pink overflow-x-clip">
        <img
          src={heroCoachImg}
          alt="Modern NBS & KBS Travels intercity coach on an expressway at golden hour"
          className="absolute inset-0 w-full h-full object-cover opacity-15"
        />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20">
          <div className="max-w-2xl mb-10">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-soft-pink text-main-text border border-border-pink font-label text-label-sm mb-4">
              <span className="material-symbols-outlined text-label-lg text-deep-pink" aria-hidden="true">
                verified
              </span>
              <span>Trusted by 1.8M+ intercity travelers across India</span>
            </div>
            <h1 className="font-headline text-display-lg-mobile md:text-display-lg text-main-text text-balance mb-4">
              Your Journey, Our Priority.
            </h1>
            <p className="font-body text-body-lg text-secondary-text text-pretty max-w-xl">
              Travel comfortably. Book your bus tickets with NBS & KBS Travels.
            </p>
          </div>

          {/* Main Bus Search Card */}
          <div className="bg-surface text-main-text rounded-xl border border-border-pink shadow-xl p-5 sm:p-6">
            <form
              onSubmit={handleSearchSubmit}
              noValidate
              className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end"
            >
              {/* From Location */}
              <div className="md:col-span-4">
                <LocationDropdown
                  id="from-input"
                  label="From City or Stop"
                  placeholder="Select departure city or stop"
                  iconName="trip_origin"
                  iconColorClass="text-[#E65313]"
                  value={fromCity}
                  options={sourceOptions}
                  emptyMessage="No matching departure stops found"
                  onSelect={handleFromSelect}
                  onClear={function () {
                    setFromCity('');
                    setErrorMessage('');
                  }}
                />
              </div>

              {/* Swap Button */}
              <div className="md:col-span-1 flex justify-center md:pb-1">
                <button
                  type="button"
                  onClick={handleSwap}
                  aria-label="Swap locations"
                  className="inline-flex items-center justify-center w-10 h-10 rounded-[10px] bg-white text-[#E65313] border border-[#E5E2DE] shadow-sm hover:bg-[#FFF3EE] hover:border-[#E65313] transition-colors duration-200"
                >
                  <span className="material-symbols-outlined text-title-md">
                    swap_horiz
                  </span>
                </button>
              </div>

              {/* To Location */}
              <div className="md:col-span-4">
                <LocationDropdown
                  id="to-input"
                  label="To City or Stop"
                  placeholder={
                    fromCity
                      ? 'Select destination city or stop'
                      : 'Select departure city first'
                  }
                  iconName="location_on"
                  iconColorClass="text-[#E65313]"
                  value={toCity}
                  options={destinationOptions}
                  disabledCity={fromCity}
                  emptyMessage="No connected destination stops found"
                  onSelect={handleToSelect}
                  onClear={function () {
                    setToCity('');
                    setErrorMessage('');
                  }}
                />
              </div>

              {/* Journey Date */}
              <div className="md:col-span-3">
                <label
                  htmlFor="date-input"
                  className="block font-label text-label-sm text-secondary-text mb-1.5"
                >
                  Journey Date
                </label>
                <div className="relative flex items-center">
                  <span
                    className="material-symbols-outlined text-secondary-text absolute left-3.5 pointer-events-none"
                    aria-hidden="true"
                  >
                    calendar_today
                  </span>
                  <input
                    id="date-input"
                    type="date"
                    min={todayStr}
                    value={journeyDate}
                    onChange={function (e) {
                      setJourneyDate(e.target.value);
                      setActiveQuickDate(-1);
                      setErrorMessage('');
                    }}
                    className="w-full pl-11 pr-3 py-3 rounded-DEFAULT bg-surface border border-border-pink font-body text-body-md text-main-text tabular-nums focus:border-dark-rose focus:ring-2 focus:ring-dark-rose/20"
                  />
                </div>
              </div>

              {/* Quick Date Pills + Submit */}
              <div className="md:col-span-12 flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-border-pink">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-label text-label-sm text-secondary-text">
                    Available dates:
                  </span>
                  {[
                    { label: 'Today', days: 0 },
                    { label: 'Tomorrow', days: 1 },
                    { label: 'Weekend', days: 2 },
                  ].map(function (pill) {
                    const isSelected = activeQuickDate === pill.days;
                    return (
                      <button
                        key={pill.label}
                        type="button"
                        onClick={function () {
                          handleQuickDate(pill.days);
                        }}
                        className={
                          isSelected
                            ? 'px-3 py-1 rounded-full bg-soft-pink text-on-soft-pink font-label text-label-sm hover:bg-sakura-pink transition-colors'
                            : 'px-3 py-1 rounded-full bg-background-pink text-main-text border border-border-pink font-label text-label-sm hover:border-dark-rose transition-colors'
                        }
                      >
                        {pill.label}
                      </button>
                    );
                  })}
                </div>

                <button
                  type="submit"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3 rounded-DEFAULT bg-sakura-btn text-on-sakura-btn font-label text-label-lg shadow-sm hover:bg-deep-sakura hover:text-on-deep-sakura transition-colors duration-state-change"
                >
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    search
                  </span>
                  <span>Search Buses</span>
                </button>
              </div>
            </form>

            {errorMessage && (
              <div
                role="alert"
                className="mt-4 flex items-center gap-2.5 px-4 py-3 rounded-DEFAULT bg-error-soft text-on-error-soft border border-error-red/30"
              >
                <span className="material-symbols-outlined text-error-red shrink-0">
                  error
                </span>
                <span className="font-label text-label-lg">{errorMessage}</span>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Popular Destinations */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
          <div>
            <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-dark-rose">
              Popular Destinations
            </h2>
            <p className="font-body text-body-md text-secondary-text mt-1">
              Frequently booked intercity routes with verified coaches and punctual
              departures.
            </p>
          </div>
          <Link
            to={ROUTES.SEARCH}
            className="inline-flex items-center gap-1.5 font-label text-label-lg text-dark-rose hover:underline"
          >
            <span>View all routes</span>
            <span className="material-symbols-outlined text-title-md">
              arrow_forward
            </span>
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 items-stretch">
          {POPULAR_CARDS.map(function (card) {
            return (
              <button
                key={card.title}
                type="button"
                onClick={function () {
                  handleRouteShortcut(card);
                }}
                className="text-left bg-surface rounded-lg border border-border-pink shadow-sm overflow-hidden flex flex-col hover:border-dark-rose hover:shadow-md transition-all duration-state-change"
              >
                <img
                  src={card.image}
                  alt={card.alt}
                  className="w-full h-44 object-cover"
                />
                <div className="p-4 flex-1 flex flex-col justify-between gap-2 w-full">
                  <div>
                    <h3 className="font-title text-title-md text-dark-rose">
                      {card.title}
                    </h3>
                    <p className="font-body text-body-md text-secondary-text">
                      {card.meta}
                    </p>
                  </div>
                  <div className="flex items-center justify-between pt-2 border-t border-border-pink">
                    <span className="font-label text-label-sm text-secondary-text">
                      Starting from
                    </span>
                    <span className="font-headline text-title-md text-dark-rose tabular-nums">
                      ₹{card.price}
                    </span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Why Choose NBS & KBS Travels */}
      <section className="bg-surface border-y border-border-pink py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-10">
            <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-dark-rose">
              Why Choose NBS & KBS Travels?
            </h2>
            <p className="font-body text-body-md text-secondary-text mt-1">
              Designed for stress-free intercity bus booking with transparent fares and
              verified operators.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 items-stretch">
            <article className="bg-surface rounded-lg border border-border-pink p-6 flex flex-col gap-3">
              <span className="w-11 h-11 rounded-md bg-soft-pink text-on-soft-pink flex items-center justify-center">
                <span className="material-symbols-outlined">bolt</span>
              </span>
              <h3 className="font-title text-title-md text-dark-rose">Easy Booking</h3>
              <p className="font-body text-body-md text-secondary-text">
                Search routes, compare live seat availability, and confirm your e-ticket
                in under two minutes.
              </p>
            </article>

            <article className="bg-surface rounded-lg border border-border-pink p-6 flex flex-col gap-3">
              <span className="w-11 h-11 rounded-md bg-soft-pink text-on-soft-pink flex items-center justify-center">
                <span className="material-symbols-outlined">verified_user</span>
              </span>
              <h3 className="font-title text-title-md text-dark-rose">
                Secure Payments
              </h3>
              <p className="font-body text-body-md text-secondary-text">
                Encrypted checkout supporting UPI, Debit Cards, Credit Cards, and major
                Indian Net Banking.
              </p>
            </article>

            <article className="bg-background-pink rounded-lg border border-border-pink p-6 flex flex-col gap-3">
              <span className="w-11 h-11 rounded-md bg-soft-pink text-on-soft-pink flex items-center justify-center">
                <span className="material-symbols-outlined">
                  airline_seat_recline_extra
                </span>
              </span>
              <h3 className="font-title text-title-md text-dark-rose">
                Comfortable Travel
              </h3>
              <p className="font-body text-body-md text-secondary-text">
                Sanitized AC sleepers, Volvo multi-axle coaches, and dedicated ladies
                seats for solo travelers.
              </p>
            </article>

            <article className="bg-background-pink rounded-lg border border-border-pink p-6 flex flex-col gap-3">
              <span className="w-11 h-11 rounded-md bg-soft-pink text-on-soft-pink flex items-center justify-center">
                <span className="material-symbols-outlined">support_agent</span>
              </span>
              <h3 className="font-title text-title-md text-dark-rose">24/7 Support</h3>
              <p className="font-body text-body-md text-secondary-text">
                Round-the-clock helpline for boarding assistance, live bus tracking, and
                quick cancellations.
              </p>
            </article>
          </div>
        </div>
      </section>

      {/* About Us Section */}
      <section
        id="about"
        className="scroll-mt-20 bg-section-pink text-main-text border-t border-border-pink py-14 sm:py-16"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col gap-10">
          {/* Intro Banner */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 flex flex-col gap-4">
              <span className="inline-flex w-fit items-center gap-1.5 px-3 py-1 rounded-full bg-soft-pink text-main-text border border-border-pink font-label text-label-sm">
                <span
                  className="material-symbols-outlined text-body-md text-deep-pink"
                  aria-hidden="true"
                >
                  directions_bus
                </span>
                <span>About NBS & KBS Travels</span>
              </span>
              <h2 className="font-display text-display-lg-mobile sm:text-headline-lg text-main-text text-balance">
                Making Intercity Bus Travel Calm, Clear, and Dependable.
              </h2>
              <p className="font-body text-body-lg text-secondary-text max-w-prose text-pretty">
                Founded in Bengaluru, NBS & KBS Travels connects 450+ Indian cities with
                verified fleet partners, transparent seat maps, and instant digital
                boarding passes.
              </p>
            </div>
            <div className="lg:col-span-5">
              <img
                src={heroCoachImg}
                alt="NBS & KBS Travels luxury intercity coach on an Indian expressway"
                className="w-full h-64 sm:h-72 object-cover rounded-lg border border-border-pink shadow-sm"
              />
            </div>
          </div>

          {/* Key Metrics */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-surface rounded-lg border border-border-pink shadow-sm p-5 flex flex-col gap-1">
              <span className="font-headline text-headline-lg text-dark-rose tabular-nums">
                450+
              </span>
              <span className="font-body text-body-md text-secondary-text">
                Indian Cities Connected
              </span>
            </div>
            <div className="bg-surface rounded-lg border border-border-pink shadow-sm p-5 flex flex-col gap-1">
              <span className="font-headline text-headline-lg text-dark-rose tabular-nums">
                1.8M+
              </span>
              <span className="font-body text-body-md text-secondary-text">
                Tickets Booked Safely
              </span>
            </div>
            <div className="bg-surface rounded-lg border border-border-pink shadow-sm p-5 flex flex-col gap-1">
              <span className="font-headline text-headline-lg text-dark-rose tabular-nums">
                98.4%
              </span>
              <span className="font-body text-body-md text-secondary-text">
                On-Time Departure Rate
              </span>
            </div>
            <div className="bg-surface rounded-lg border border-border-pink shadow-sm p-5 flex flex-col gap-1">
              <span className="font-headline text-headline-lg text-dark-rose tabular-nums">
                24/7
              </span>
              <span className="font-body text-body-md text-secondary-text">
                Live Passenger Support
              </span>
            </div>
          </div>

          {/* Mission & Vision */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <article className="bg-surface rounded-lg border border-border-pink shadow-sm p-6 flex flex-col gap-2">
              <span className="font-label text-label-sm text-dark-rose uppercase tracking-wide">
                Our Mission
              </span>
              <h3 className="font-headline text-headline-md text-main-text">
                Effortless Intercity Mobility for Every Traveler
              </h3>
              <p className="font-body text-body-md text-secondary-text text-pretty">
                To make intercity bus travel across India predictable, comfortable, and
                transparent through verified coaches, honest pricing, and instant digital
                ticketing.
              </p>
            </article>
            <article className="bg-surface rounded-lg border border-border-pink shadow-sm p-6 flex flex-col gap-2">
              <span className="font-label text-label-sm text-dark-rose uppercase tracking-wide">
                Our Vision
              </span>
              <h3 className="font-headline text-headline-md text-main-text">
                India&apos;s Most Trusted Coach Network
              </h3>
              <p className="font-body text-body-md text-secondary-text text-pretty">
                To set the national benchmark for passenger safety, women-friendly
                seating, and punctual highway connectivity across 1,000+ destinations.
              </p>
            </article>
          </div>

          {/* Services & Standards */}
          <div className="flex flex-col gap-6">
            <div className="max-w-2xl flex flex-col gap-2">
              <h3 className="font-headline text-headline-lg-mobile sm:text-headline-md text-dark-rose text-balance">
                Our Services &amp; Standards on Every Route
              </h3>
              <p className="font-body text-body-md text-secondary-text text-pretty">
                Every coach listed on NBS & KBS Travels undergoes a 32-point safety,
                cleanliness, and punctuality audit before going live.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
              <article className="bg-surface rounded-lg border border-border-pink shadow-sm p-6 flex flex-col gap-3">
                <span className="w-11 h-11 rounded-md bg-soft-pink text-on-soft-pink flex items-center justify-center">
                  <span className="material-symbols-outlined">verified_user</span>
                </span>
                <h4 className="font-title text-title-md text-dark-rose">
                  Verified Fleet Partners
                </h4>
                <p className="font-body text-body-md text-secondary-text text-pretty">
                  We partner directly with licensed state and private operators, ensuring
                  GPS-tracked coaches and trained drivers.
                </p>
              </article>

              <article className="bg-surface rounded-lg border border-border-pink shadow-sm p-6 flex flex-col gap-3">
                <span className="w-11 h-11 rounded-md bg-soft-pink text-on-soft-pink flex items-center justify-center">
                  <span className="material-symbols-outlined">event_seat</span>
                </span>
                <h4 className="font-title text-title-md text-dark-rose">
                  Exact Seat Transparency
                </h4>
                <p className="font-body text-body-md text-secondary-text text-pretty">
                  Select your exact sleeper berth or seater window seat with clear
                  ladies-only seat indicators and zero hidden markups.
                </p>
              </article>

              <article className="bg-surface rounded-lg border border-border-pink shadow-sm p-6 flex flex-col gap-3">
                <span className="w-11 h-11 rounded-md bg-soft-pink text-on-soft-pink flex items-center justify-center">
                  <span className="material-symbols-outlined">support_agent</span>
                </span>
                <h4 className="font-title text-title-md text-dark-rose">
                  Human Help When It Matters
                </h4>
                <p className="font-body text-body-md text-secondary-text text-pretty">
                  From boarding-point directions to instant cancellation refunds, our
                  Bengaluru support desk answers in under 90 seconds.
                </p>
              </article>
            </div>
          </div>

          {/* CTA Banner */}
          <div className="bg-surface rounded-lg border border-border-pink shadow-sm p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
            <div className="flex flex-col gap-1.5">
              <h3 className="font-headline text-headline-md text-main-text">
                Ready to plan your next intercity trip?
              </h3>
              <p className="font-body text-body-md text-secondary-text">
                Search verified AC Sleeper and Seater buses across India.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <Link
                to={ROUTES.SEARCH}
                className="px-5 py-2.5 rounded-DEFAULT bg-sakura-btn text-on-sakura-btn font-label text-label-lg hover:bg-deep-sakura hover:text-on-deep-sakura transition-colors"
              >
                Search Buses
              </Link>
              <Link
                to={ROUTES.CONTACT}
                className="px-5 py-2.5 rounded-DEFAULT border border-border-pink text-dark-rose font-label text-label-lg hover:bg-background-pink transition-colors"
              >
                Contact Us
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="text-center mb-8">
          <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-dark-rose">
            Frequently Asked Questions
          </h2>
          <p className="font-body text-body-md text-secondary-text mt-1">
            Quick answers about tickets, boarding points, and cancellations.
          </p>
        </div>
        <div className="flex flex-col gap-3">
          <details
            className="bg-surface rounded-lg border border-border-pink p-5 group"
            open
          >
            <summary className="font-title text-title-md text-dark-rose cursor-pointer flex items-center justify-between list-none">
              <span>Do I need a printed ticket to board my bus?</span>
              <span className="material-symbols-outlined text-secondary-text group-open:rotate-180 transition-transform">
                expand_more
              </span>
            </summary>
            <p className="font-body text-body-md text-secondary-text mt-3 text-pretty">
              No, an e-ticket on your phone along with a valid government-issued photo
              ID (Aadhaar, PAN, Passport, or Driving Licence) is accepted on all NBS &amp; KBS
              Travels routes.
            </p>
          </details>

          <details className="bg-surface rounded-lg border border-border-pink p-5 group">
            <summary className="font-title text-title-md text-dark-rose cursor-pointer flex items-center justify-between list-none">
              <span>How do Ladies Seats work during seat selection?</span>
              <span className="material-symbols-outlined text-secondary-text group-open:rotate-180 transition-transform">
                expand_more
              </span>
            </summary>
            <p className="font-body text-body-md text-secondary-text mt-3 text-pretty">
              Seats highlighted in Soft Pink are reserved exclusively for female
              passengers or adjacent female co-travelers to ensure comfortable
              overnight journeys.
            </p>
          </details>

          <details className="bg-surface rounded-lg border border-border-pink p-5 group">
            <summary className="font-title text-title-md text-dark-rose cursor-pointer flex items-center justify-between list-none">
              <span>Can I cancel my booking and get a refund?</span>
              <span className="material-symbols-outlined text-secondary-text group-open:rotate-180 transition-transform">
                expand_more
              </span>
            </summary>
            <p className="font-body text-body-md text-secondary-text mt-3 text-pretty">
              Yes. Eligible upcoming bookings can be cancelled directly from My
              Bookings. Refunds are processed back to your original payment method
              within 3–5 business days.
            </p>
          </details>
        </div>
      </section>

      {/* Featured Offers Section (5 Offers at Bottom of Homepage) */}
      <section
        id="offers"
        className="bg-section-pink border-t border-border-pink py-14"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col gap-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-dark-rose">
                Special Travel Offers
              </h2>
              <p className="font-body text-body-md text-secondary-text mt-1">
                Apply these demo coupon codes during checkout to save on your ticket.
              </p>
            </div>
          </div>

          {offerNotice && (
            <div
              role="status"
              className="bg-white rounded-[10px] border border-[#E65313]/40 px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-body-md text-[#222222]"
            >
              <span>{offerNotice}</span>
              <Link
                to={ROUTES.SEARCH}
                className="px-4 py-1.5 rounded-[10px] bg-[#E65313] text-white font-label text-label-sm hover:bg-[#D94A0D] transition-colors"
              >
                Search Buses
              </Link>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 items-stretch">
            {topFiveOffers.map(function (offer) {
              return (
                <article
                  key={offer.id}
                  className="bg-white rounded-[12px] border border-[#E5E2DE] shadow-sm p-4 flex flex-col justify-between gap-4"
                >
                  <div className="flex flex-col gap-2.5">
                    <span className="inline-block w-fit px-2.5 py-0.5 rounded-full bg-[#FFF3F0] text-[#E65313] font-label text-label-sm font-bold">
                      {offer.discountLabel}
                    </span>
                    <h3 className="font-title text-title-md text-[#222222]">
                      {offer.title}
                    </h3>
                    <p className="font-body text-[13px] text-[#68717E]">
                      {offer.description}
                    </p>
                    <div className="px-3 py-1.5 rounded-[8px] bg-[#FBF5EF] border border-dashed border-[#E65313]/50 flex items-center justify-between gap-2">
                      <span className="text-[11px] text-[#68717E] font-medium">
                        Code
                      </span>
                      <span className="font-mono text-[13px] font-bold text-[#E65313]">
                        {offer.code}
                      </span>
                    </div>
                    <p className="text-[12px] text-[#68717E] tabular-nums">
                      Min ₹{offer.minAmount.toLocaleString('en-IN')} • Max off ₹
                      {offer.maxDiscount.toLocaleString('en-IN')}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={function () {
                      handleSelectHomeOffer(offer.code);
                    }}
                    className="w-full py-2 rounded-[10px] bg-[#E65313] text-white font-label text-label-sm hover:bg-[#D94A0D] transition-colors"
                  >
                    Use Offer
                  </button>
                </article>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}

export default HomePage;
