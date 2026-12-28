import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getSeatSelectionPath } from '../constants/routes';
import { useBooking } from '../context/BookingContext';
import { useData } from '../context/DataContext';
import LocationDropdown from '../components/home/LocationDropdown';
import {
  STITCH_CITY_STOPS,
  getDestinationStopsForSource,
  normalizeCityName,
} from '../data/stopsData';

function timeToMinutes(timeStr) {
  if (!timeStr || !timeStr.includes(':')) return 0;
  const parts = timeStr.split(':');
  return Number(parts[0]) * 60 + Number(parts[1]);
}

function durationToMinutes(durStr) {
  if (!durStr) return 300;
  const hMatch = durStr.match(/(\d+)h/);
  const mMatch = durStr.match(/(\d+)m/);
  return (hMatch ? Number(hMatch[1]) * 60 : 0) + (mMatch ? Number(mMatch[1]) : 0);
}

function getTimeBucket(timeStr) {
  const hour = Number((timeStr || '00:00').split(':')[0]);
  if (hour >= 6 && hour < 12) return 'morning';
  if (hour >= 12 && hour < 18) return 'afternoon';
  return 'night';
}

function SearchResultsPage() {
  const { bookingDraft, setSearchCriteria, selectBusForBooking } = useBooking();
  const { buses, isDataLoading, dataError } = useData();
  const navigate = useNavigate();

  const todayStr = new Date().toISOString().split('T')[0];

  const [routeFrom, setRouteFrom] = useState(
    bookingDraft.searchFrom || 'Coimbatore — Gandhipuram Terminal'
  );
  const [routeTo, setRouteTo] = useState(
    bookingDraft.searchTo || 'Chennai — Koyambedu Omni Bus Stand'
  );
  const [routeDate, setRouteDate] = useState(
    bookingDraft.journeyDate || todayStr
  );

  // Inline bar draft values
  const [inlineFrom, setInlineFrom] = useState(routeFrom);
  const [inlineTo, setInlineTo] = useState(routeTo);
  const [inlineDate, setInlineDate] = useState(routeDate);
  const [inlineError, setInlineError] = useState('');

  // Keep search results synced with latest search criteria from Homepage / BookingContext
  useEffect(
    function () {
      if (bookingDraft.searchFrom && bookingDraft.searchTo) {
        setRouteFrom(bookingDraft.searchFrom);
        setRouteTo(bookingDraft.searchTo);
        setInlineFrom(bookingDraft.searchFrom);
        setInlineTo(bookingDraft.searchTo);
      }
      if (bookingDraft.journeyDate) {
        setRouteDate(bookingDraft.journeyDate);
        setInlineDate(bookingDraft.journeyDate);
      }
    },
    [bookingDraft.searchFrom, bookingDraft.searchTo, bookingDraft.journeyDate]
  );

  // Modal state
  const [isModifyOpen, setIsModifyOpen] = useState(false);
  const [modFrom, setModFrom] = useState(routeFrom);
  const [modTo, setModTo] = useState(routeTo);
  const [modDate, setModDate] = useState(routeDate);
  const [modError, setModError] = useState('');

  // Prototype state previewer (mirrors Stitch screen)
  const [viewState, setViewState] = useState('results');

  // Keep viewState synced with backend loading/error state
  useEffect(
    function () {
      if (isDataLoading) {
        setViewState('loading');
      } else if (dataError) {
        setViewState('error');
      } else {
        setViewState('results');
      }
    },
    [isDataLoading, dataError]
  );

  // Filter & Sort state
  const [showFilters, setShowFilters] = useState(false);
  const [acFilters, setAcFilters] = useState(['AC', 'Non-AC']);
  const [typeFilters, setTypeFilters] = useState(['Sleeper', 'Seater']);
  const [depBuckets, setDepBuckets] = useState(['morning', 'afternoon', 'night']);
  const [arrBuckets, setArrBuckets] = useState(['morning', 'afternoon', 'night']);
  const [selectedOperators, setSelectedOperators] = useState([]);
  const [maxPrice, setMaxPrice] = useState(2000);
  const [minSeats, setMinSeats] = useState(1);
  const [sortBy, setSortBy] = useState('cheapest');

  function toggleFilter(list, setList, value) {
    setViewState('results');
    if (list.includes(value)) {
      setList(
        list.filter(function (item) {
          return item !== value;
        })
      );
    } else {
      setList([...list, value]);
    }
  }

  function resetAllFilters() {
    setAcFilters(['AC', 'Non-AC']);
    setTypeFilters(['Sleeper', 'Seater']);
    setDepBuckets(['morning', 'afternoon', 'night']);
    setArrBuckets(['morning', 'afternoon', 'night']);
    setSelectedOperators([]);
    setMaxPrice(2000);
    setMinSeats(1);
    setViewState('results');
  }

  function validateRoute(fromVal, toVal, dateVal) {
    if (!fromVal.trim() || !toVal.trim() || !dateVal) {
      return {
        ok: false,
        state: 'invalid-route',
        msg: 'Please enter a departure city, destination city, and journey date.',
      };
    }
    if (normalizeCityName(fromVal) === normalizeCityName(toVal)) {
      return {
        ok: false,
        state: 'invalid-route',
        msg: 'Origin and destination cannot be the same city. Please choose two different cities.',
      };
    }
    if (dateVal < todayStr) {
      return {
        ok: false,
        state: 'invalid-date',
        msg: 'Journey date cannot be in the past. Please pick today or a future date.',
      };
    }
    return { ok: true };
  }

  function handleInlineSubmit(event) {
    event.preventDefault();
    const check = validateRoute(inlineFrom, inlineTo, inlineDate);
    if (!check.ok) {
      setInlineError(check.msg);
      setViewState(check.state);
      return;
    }

    setInlineError('');
    setRouteFrom(inlineFrom);
    setRouteTo(inlineTo);
    setRouteDate(inlineDate);
    setSearchCriteria(inlineFrom, inlineTo, inlineDate);
    setViewState('loading');
    setTimeout(function () {
      setViewState('results');
    }, 300);
  }

  function handleApplyModal() {
    const check = validateRoute(modFrom, modTo, modDate);
    if (!check.ok) {
      setModError(check.msg);
      return;
    }
    setModError('');
    setRouteFrom(modFrom);
    setRouteTo(modTo);
    setRouteDate(modDate);
    setInlineFrom(modFrom);
    setInlineTo(modTo);
    setInlineDate(modDate);
    setSearchCriteria(modFrom, modTo, modDate);
    setIsModifyOpen(false);
    setViewState('loading');
    setTimeout(function () {
      setViewState('results');
    }, 300);
  }

  // Find active buses that match the selected source and destination cities
  function getMatchingRouteBuses() {
    const fromKey = normalizeCityName(routeFrom);
    const toKey = normalizeCityName(routeTo);

    const matched = buses.filter(function (bus) {
      if (bus.status && bus.status !== 'Active') {
        return false;
      }
      const busFrom = normalizeCityName(bus.from);
      const busTo = normalizeCityName(bus.to);
      return busFrom === fromKey && busTo === toKey;
    });

    return matched.map(function (bus) {
      const baseSeats =
        bus.availableSeats !== undefined
          ? Number(bus.availableSeats)
          : Number(bus.totalSeats || 24);
      const availableSeats = Math.max(
        0,
        baseSeats - (bus.bookedSeats ? bus.bookedSeats.length : 0)
      );
      const acLabel = bus.isAC ? 'AC' : 'Non-AC';
      const depStop =
        bus.boardingPoints && bus.boardingPoints.length > 0
          ? bus.boardingPoints[0].name.split(/\s*[—–]\s*/).pop().trim()
          : routeFrom.split(/\s*[—–]\s*/).pop().trim();
      const arrStop =
        bus.droppingPoints && bus.droppingPoints.length > 0
          ? bus.droppingPoints[0].name.split(/\s*[—–]\s*/).pop().trim()
          : routeTo.split(/\s*[—–]\s*/).pop().trim();

      return {
        ...bus,
        availableSeats: availableSeats,
        acLabel: acLabel,
        depStop: depStop,
        arrStop: arrStop,
        depBucket: getTimeBucket(bus.departureTime),
        arrBucket: getTimeBucket(bus.arrivalTime),
        depMins: timeToMinutes(bus.departureTime),
        arrMins: timeToMinutes(bus.arrivalTime),
        durMins: durationToMinutes(bus.duration),
      };
    });
  }

  const routeBuses = getMatchingRouteBuses();

  // Collect unique operator names for the filter sidebar
  function getOperatorNames() {
    const names = [];
    routeBuses.forEach(function (bus) {
      if (bus.operatorName && !names.includes(bus.operatorName)) {
        names.push(bus.operatorName);
      }
    });
    return names.sort();
  }

  const availableOperators = getOperatorNames();

  // Apply selected filters and sorting to the matching buses
  function getFilteredAndSortedBuses() {
    if (viewState === 'empty-filters') {
      return [];
    }

    const filtered = routeBuses.filter(function (bus) {
      const matchesOperator =
        selectedOperators.length === 0 ||
        selectedOperators.includes(bus.operatorName);

      if (!acFilters.includes(bus.acLabel)) return false;
      if (!typeFilters.includes(bus.seatCategory)) return false;
      if (!depBuckets.includes(bus.depBucket)) return false;
      if (!arrBuckets.includes(bus.arrBucket)) return false;
      if (!matchesOperator) return false;
      if (bus.price > maxPrice) return false;
      if (bus.availableSeats < minSeats) return false;

      return true;
    });

    return [...filtered].sort(function (a, b) {
      if (sortBy === 'cheapest') return a.price - b.price;
      if (sortBy === 'rating') return (b.rating || 0) - (a.rating || 0);
      if (sortBy === 'departure') return a.depMins - b.depMins;
      if (sortBy === 'duration') return a.durMins - b.durMins;
      return 0;
    });
  }

  const filteredBuses = getFilteredAndSortedBuses();

  function handleSelectBus(bus) {
    selectBusForBooking(bus, routeDate, routeFrom, routeTo);
    navigate(getSeatSelectionPath(bus.id));
  }

  let badgeLabel = `${filteredBuses.length} ${
    filteredBuses.length === 1 ? 'Bus' : 'Buses'
  } Available`;
  if (viewState === 'loading') badgeLabel = 'Searching...';
  if (viewState === 'no-buses') badgeLabel = '0 Buses Available';
  if (viewState === 'invalid-route') badgeLabel = 'Invalid Route';
  if (viewState === 'invalid-date') badgeLabel = 'Invalid Date';

  return (
    <div className="flex-1 flex flex-col">
      {/* Top Route Summary & Inline Search Bar */}
      <section className="bg-surface border-b border-border-pink">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-4">
              <div className="flex items-center gap-2">
                <span className="font-headline text-headline-md text-dark-rose">
                  {routeFrom.split('—')[0].trim()}
                </span>
                <span className="material-symbols-outlined text-sakura-pink">
                  arrow_forward
                </span>
                <span className="font-headline text-headline-md text-dark-rose">
                  {routeTo.split('—')[0].trim()}
                </span>
              </div>
              <span className="h-5 w-px bg-border-pink hidden sm:inline-block" />
              <div className="flex items-center gap-1.5 text-secondary-text font-body text-body-md">
                <span className="material-symbols-outlined text-title-md">
                  calendar_today
                </span>
                <span className="tabular-nums">{routeDate}</span>
              </div>
              <span
                role="status"
                className="inline-flex items-center px-3 py-1 rounded-full bg-soft-pink text-on-soft-pink font-label text-label-sm"
              >
                {badgeLabel}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={function () {
                  setModFrom(routeFrom);
                  setModTo(routeTo);
                  setModDate(routeDate);
                  setModError('');
                  setIsModifyOpen(true);
                }}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-DEFAULT bg-surface text-dark-rose border border-border-pink font-label text-label-lg hover:bg-background-pink transition-colors"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  edit
                </span>
                <span>Modify Search</span>
              </button>
            </div>
          </div>

          {/* Inline Quick Search Form */}
          <form
            onSubmit={handleInlineSubmit}
            noValidate
            className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end pt-3 border-t border-border-pink"
          >
            <div className="md:col-span-4">
              <LocationDropdown
                id="inline-from"
                label="From City or Stop"
                placeholder="Select departure stop"
                iconName="trip_origin"
                iconColorClass="text-[#E65313]"
                value={inlineFrom}
                options={STITCH_CITY_STOPS}
                emptyMessage="No matching departure stops found"
                onSelect={function (selected) {
                  setInlineFrom(selected);
                  setInlineError('');
                  const validDestinations = getDestinationStopsForSource(selected);
                  const stillValid = validDestinations.some(function (stop) {
                    return normalizeCityName(stop) === normalizeCityName(inlineTo);
                  });
                  if (inlineTo && !stillValid) {
                    setInlineTo('');
                  }
                }}
                onClear={function () {
                  setInlineFrom('');
                  setInlineError('');
                }}
              />
            </div>

            <div className="md:col-span-1 flex justify-center md:pb-1">
              <button
                type="button"
                aria-label="Swap source and destination"
                onClick={function () {
                  const temp = inlineFrom;
                  setInlineFrom(inlineTo);
                  setInlineTo(temp);
                  setInlineError('');
                }}
                className="inline-flex items-center justify-center w-10 h-10 rounded-[10px] bg-white text-[#E65313] border border-[#E5E2DE] hover:bg-[#FFF3F0] hover:border-[#E65313] transition-colors"
              >
                <span className="material-symbols-outlined text-title-md">
                  swap_horiz
                </span>
              </button>
            </div>

            <div className="md:col-span-4">
              <LocationDropdown
                id="inline-to"
                label="To City or Stop"
                placeholder={
                  inlineFrom ? 'Select destination stop' : 'Select departure first'
                }
                iconName="location_on"
                iconColorClass="text-[#E65313]"
                value={inlineTo}
                options={getDestinationStopsForSource(inlineFrom)}
                disabledCity={inlineFrom}
                emptyMessage="No connected destination stops found"
                onSelect={function (selected) {
                  setInlineTo(selected);
                  setInlineError('');
                }}
                onClear={function () {
                  setInlineTo('');
                  setInlineError('');
                }}
              />
            </div>

            <div className="md:col-span-3 flex flex-wrap sm:flex-nowrap items-end gap-2">
              <label className="flex-1 min-w-[130px]">
                <span className="block font-label text-label-sm text-secondary-text mb-1">
                  Journey Date
                </span>
                <input
                  type="date"
                  value={inlineDate}
                  onChange={function (e) {
                    setInlineDate(e.target.value);
                  }}
                  className="w-full px-3 py-2 rounded-DEFAULT bg-background-pink border border-border-pink font-body text-body-md text-main-text tabular-nums focus:border-dark-rose focus:ring-2 focus:ring-dark-rose/20"
                />
              </label>
              <button
                type="submit"
                className="px-4 py-2 rounded-DEFAULT bg-sakura-btn text-on-sakura-btn font-label text-label-lg hover:bg-deep-sakura hover:text-on-deep-sakura transition-colors whitespace-nowrap"
              >
                Search Buses
              </button>
            </div>
          </form>

          {inlineError && (
            <div
              role="alert"
              className="flex items-center gap-2 px-3.5 py-2.5 rounded-DEFAULT bg-error-soft text-on-error-soft border border-error-red/30"
            >
              <span className="material-symbols-outlined text-error-red text-title-md shrink-0">
                error
              </span>
              <span className="font-label text-label-sm">{inlineError}</span>
            </div>
          )}
        </div>
      </section>

      {/* Main Content */}
      <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Filters Sidebar (toggleable) */}
        {showFilters && (
        <aside className="lg:col-span-3 bg-white rounded-[12px] border border-[#E5E2DE] shadow-sm p-5 flex flex-col gap-6">
          <div className="flex items-center justify-between pb-3 border-b border-[#E5E2DE]">
            <h2 className="font-title text-title-md text-[#222222] flex items-center gap-2">
              <span className="material-symbols-outlined text-[#E65313]">tune</span>
              <span>Filters</span>
            </h2>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={resetAllFilters}
                className="font-label text-label-sm text-[#E65313] hover:underline"
              >
                Reset All
              </button>
              <button
                type="button"
                aria-label="Hide filters"
                onClick={function () {
                  setShowFilters(false);
                }}
                className="p-1 rounded-[6px] text-[#68717E] hover:text-[#222222] hover:bg-[#FBF5EF] transition-colors"
              >
                <span className="material-symbols-outlined text-[18px]">close</span>
              </button>
            </div>
          </div>

          <div className="flex flex-col gap-2.5">
            <h3 className="font-label text-label-lg text-main-text">
              Climate Control
            </h3>
            {['AC', 'Non-AC'].map(function (val) {
              return (
                <label
                  key={val}
                  className="flex items-center gap-2.5 text-body-md text-main-text cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={acFilters.includes(val)}
                    onChange={function () {
                      toggleFilter(acFilters, setAcFilters, val);
                    }}
                    className="rounded border-[#E5E2DE] accent-[#E65313] focus:ring-[#E65313]"
                  />
                  <span>{val} Coaches</span>
                </label>
              );
            })}
          </div>

          <div className="flex flex-col gap-2.5">
            <h3 className="font-label text-label-lg text-main-text">Bus Type</h3>
            {[
              { value: 'Sleeper', label: 'Sleeper (2+1)' },
              { value: 'Seater', label: 'Seater / Semi-Sleeper' },
            ].map(function (item) {
              return (
                <label
                  key={item.value}
                  className="flex items-center gap-2.5 text-body-md text-main-text cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={typeFilters.includes(item.value)}
                    onChange={function () {
                      toggleFilter(typeFilters, setTypeFilters, item.value);
                    }}
                    className="rounded border-[#E5E2DE] accent-[#E65313] focus:ring-[#E65313]"
                  />
                  <span>{item.label}</span>
                </label>
              );
            })}
          </div>

          <div className="flex flex-col gap-2.5">
            <h3 className="font-label text-label-lg text-main-text">
              Departure Time
            </h3>
            {[
              { value: 'morning', label: 'Morning (06:00 – 12:00)' },
              { value: 'afternoon', label: 'Afternoon (12:00 – 18:00)' },
              { value: 'night', label: 'Evening / Night (18:00 – 06:00)' },
            ].map(function (slot) {
              return (
                <label
                  key={slot.value}
                  className="flex items-center gap-2.5 text-body-md text-main-text cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={depBuckets.includes(slot.value)}
                    onChange={function () {
                      toggleFilter(depBuckets, setDepBuckets, slot.value);
                    }}
                    className="rounded border-[#E5E2DE] accent-[#E65313] focus:ring-[#E65313]"
                  />
                  <span>{slot.label}</span>
                </label>
              );
            })}
          </div>

          <div className="flex flex-col gap-2.5">
            <h3 className="font-label text-label-lg text-main-text">
              Arrival Time
            </h3>
            {[
              { value: 'morning', label: 'Morning (05:00 – 12:00)' },
              { value: 'afternoon', label: 'Afternoon (12:00 – 18:00)' },
              { value: 'night', label: 'Evening / Night (18:00 – 05:00)' },
            ].map(function (slot) {
              return (
                <label
                  key={slot.value}
                  className="flex items-center gap-2.5 text-body-md text-main-text cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={arrBuckets.includes(slot.value)}
                    onChange={function () {
                      toggleFilter(arrBuckets, setArrBuckets, slot.value);
                    }}
                    className="rounded border-[#E5E2DE] accent-[#E65313] focus:ring-[#E65313]"
                  />
                  <span>{slot.label}</span>
                </label>
              );
            })}
          </div>

          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <h3 className="font-label text-label-lg text-main-text">Max Price</h3>
              <span className="font-mono text-mono-md text-dark-rose tabular-nums">
                ₹{maxPrice.toLocaleString('en-IN')}
              </span>
            </div>
            <input
              type="range"
              min="400"
              max="2000"
              step="50"
              value={maxPrice}
              onChange={function (e) {
                setViewState('results');
                setMaxPrice(Number(e.target.value));
              }}
              className="w-full accent-sakura-btn"
            />
          </div>

          <div className="flex flex-col gap-2">
            <label
              htmlFor="min-seats"
              className="font-label text-label-lg text-main-text"
            >
              Minimum Available Seats
            </label>
            <select
              id="min-seats"
              value={minSeats}
              onChange={function (e) {
                setViewState('results');
                setMinSeats(Number(e.target.value));
              }}
              className="px-3 py-2 rounded-DEFAULT border border-border-pink bg-surface text-body-md focus:border-dark-rose focus:ring-2 focus:ring-dark-rose/20"
            >
              <option value={1}>1+ seats</option>
              <option value={5}>5+ seats</option>
              <option value={10}>10+ seats</option>
            </select>
          </div>

          <div className="flex flex-col gap-2.5">
            <h3 className="font-label text-label-lg text-main-text">
              Bus Operator
            </h3>
            <div className="flex flex-col gap-2 max-h-48 overflow-y-auto dropdown-scroll pr-1">
              {availableOperators.map(function (operator) {
                return (
                  <label
                    key={operator}
                    className="flex items-center gap-2.5 text-body-md text-main-text cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={selectedOperators.includes(operator)}
                      onChange={function () {
                        toggleFilter(selectedOperators, setSelectedOperators, operator);
                      }}
                      className="rounded border-[#E5E2DE] accent-[#E65313] focus:ring-[#E65313]"
                    />
                    <span className="truncate">{operator}</span>
                  </label>
                );
              })}
            </div>
          </div>
        </aside>
        )}

        {/* Results Column */}
        <section
          className={`${
            showFilters ? 'lg:col-span-9' : 'lg:col-span-12'
          } flex flex-col gap-5`}
        >
          {/* Demo Data Notice */}
          <div className="flex flex-wrap items-center gap-2 px-4 py-2.5 rounded-[12px] bg-[#FBF5EF] border border-[#E5E2DE] text-[#68717E] font-body text-[13px]">
            <span
              className="material-symbols-outlined text-[#E65313] text-[18px] shrink-0"
              aria-hidden="true"
            >
              info
            </span>
            <span>
              <strong className="text-[#222222] font-semibold">Demo Data:</strong>{' '}
              Bus listings, prices, ratings, and seat availability shown below are
              sample data for preview — not live inventory.
            </span>
          </div>

          {/* Sorting & Filter Toggle Bar */}
          <div className="bg-white rounded-[12px] border border-[#E5E2DE] px-5 py-3.5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={function () {
                  setShowFilters(function (prev) {
                    return !prev;
                  });
                }}
                aria-expanded={showFilters}
                className={
                  showFilters
                    ? 'inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-[10px] bg-[#FFF3F0] text-[#E65313] border border-[#E65313] font-label text-label-sm transition-colors'
                    : 'inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-[10px] bg-white text-[#222222] border border-[#E5E2DE] font-label text-label-sm hover:border-[#E65313] hover:text-[#E65313] transition-colors'
                }
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  tune
                </span>
                <span>{showFilters ? 'Hide Filters' : 'Filters'}</span>
              </button>
              <span className="font-label text-label-sm text-[#68717E]">
                Showing demo buses for {routeFrom.split('—')[0].trim()} →{' '}
                {routeTo.split('—')[0].trim()}
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-label text-label-sm text-[#68717E] mr-1">
                Sort by:
              </span>
              {[
                { key: 'cheapest', label: 'Cheapest First' },
                { key: 'rating', label: 'Highest Rated' },
                { key: 'departure', label: 'Earliest Departure' },
                { key: 'duration', label: 'Shortest Duration' },
              ].map(function (opt) {
                const isActive = sortBy === opt.key;
                return (
                  <button
                    key={opt.key}
                    type="button"
                    onClick={function () {
                      setSortBy(opt.key);
                    }}
                    className={
                      isActive
                        ? 'px-3 py-1.5 rounded-[10px] bg-[#E65313] text-white font-label text-label-sm hover:bg-[#D94A0D] transition-colors'
                        : 'px-3 py-1.5 rounded-[10px] bg-[#FBF5EF] text-[#222222] border border-[#E5E2DE] font-label text-label-sm hover:border-[#E65313] transition-colors'
                    }
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          {viewState === 'loading' && (
            <div role="status" className="flex flex-col gap-4">
              <div className="bg-surface rounded-lg border border-border-pink p-5 flex items-center gap-3">
                <span className="material-symbols-outlined animate-spin text-dark-rose">
                  progress_activity
                </span>
                <span className="font-label text-label-lg text-dark-rose">
                  Searching verified coaches for your route...
                </span>
              </div>
              {[1, 2].map(function (k) {
                return (
                  <div
                    key={k}
                    className="bg-surface rounded-lg border border-border-pink p-6 flex flex-col gap-4 animate-pulse"
                  >
                    <div className="h-5 w-48 rounded bg-soft-pink" />
                    <div className="h-12 w-full rounded bg-background-pink" />
                    <div className="h-8 w-32 rounded bg-soft-pink self-end" />
                  </div>
                );
              })}
            </div>
          )}

          {viewState === 'no-buses' && (
            <div className="bg-surface rounded-xl border border-border-pink p-12 text-center flex flex-col items-center gap-4">
              <span className="w-14 h-14 rounded-full bg-soft-pink text-on-soft-pink flex items-center justify-center">
                <span className="material-symbols-outlined text-headline-lg">
                  directions_bus
                </span>
              </span>
              <h3 className="font-headline text-headline-md text-dark-rose">
                No buses available on this date
              </h3>
              <p className="font-body text-body-md text-secondary-text max-w-md">
                All coaches for this corridor are sold out or not scheduled on the
                selected date.
              </p>
              <button
                type="button"
                onClick={function () {
                  setViewState('results');
                }}
                className="px-5 py-2.5 rounded-DEFAULT bg-sakura-btn text-on-sakura-btn font-label text-label-lg hover:bg-deep-sakura hover:text-on-deep-sakura"
              >
                Show Available Buses
              </button>
            </div>
          )}

          {viewState === 'invalid-route' && (
            <div
              role="alert"
              className="bg-surface rounded-xl border border-error-red/40 p-12 text-center flex flex-col items-center gap-4"
            >
              <span className="w-14 h-14 rounded-full bg-error-soft text-on-error-soft flex items-center justify-center">
                <span className="material-symbols-outlined text-headline-lg">
                  wrong_location
                </span>
              </span>
              <h3 className="font-headline text-headline-md text-dark-rose">
                Invalid Route Selected
              </h3>
              <p className="font-body text-body-md text-secondary-text max-w-md">
                Origin and destination cannot be the same city or an unrecognized stop.
              </p>
              <button
                type="button"
                onClick={function () {
                  setRouteFrom('Mumbai — Borivali East');
                  setRouteTo('Pune — Wakad Flyover');
                  setInlineFrom('Mumbai — Borivali East');
                  setInlineTo('Pune — Wakad Flyover');
                  setInlineError('');
                  setViewState('results');
                }}
                className="px-5 py-2.5 rounded-DEFAULT bg-sakura-btn text-on-sakura-btn font-label text-label-lg hover:bg-deep-sakura hover:text-on-deep-sakura"
              >
                Restore Mumbai → Pune
              </button>
            </div>
          )}

          {viewState === 'invalid-date' && (
            <div
              role="alert"
              className="bg-surface rounded-xl border border-error-red/40 p-12 text-center flex flex-col items-center gap-4"
            >
              <span className="w-14 h-14 rounded-full bg-error-soft text-on-error-soft flex items-center justify-center">
                <span className="material-symbols-outlined text-headline-lg">
                  event_busy
                </span>
              </span>
              <h3 className="font-headline text-headline-md text-dark-rose">
                Invalid Journey Date
              </h3>
              <p className="font-body text-body-md text-secondary-text max-w-md">
                Journey dates in the past cannot be booked. Please select today or an
                upcoming travel date.
              </p>
              <button
                type="button"
                onClick={function () {
                  setRouteDate(todayStr);
                  setInlineDate(todayStr);
                  setInlineError('');
                  setViewState('results');
                }}
                className="px-5 py-2.5 rounded-DEFAULT bg-sakura-btn text-on-sakura-btn font-label text-label-lg hover:bg-deep-sakura hover:text-on-deep-sakura"
              >
                Use Upcoming Date
              </button>
            </div>
          )}

          {(viewState === 'results' || viewState === 'empty-filters') &&
            (routeBuses.length === 0 ? (
              <div className="bg-white rounded-[12px] border border-[#E5E2DE] p-12 text-center flex flex-col items-center gap-4">
                <span className="w-14 h-14 rounded-full bg-[#FFF3F0] text-[#E65313] flex items-center justify-center">
                  <span className="material-symbols-outlined text-headline-lg">
                    directions_bus
                  </span>
                </span>
                <h3 className="font-headline text-headline-md text-[#222222]">
                  No Buses Found
                </h3>
                <p className="font-body text-body-md text-[#68717E] max-w-md">
                  No demo buses are currently listed from{' '}
                  <strong className="text-[#222222]">
                    {routeFrom.split(/\s*[—–]\s*/)[0].trim()}
                  </strong>{' '}
                  to{' '}
                  <strong className="text-[#222222]">
                    {routeTo.split(/\s*[—–]\s*/)[0].trim()}
                  </strong>
                  . Try modifying your search to another supported route.
                </p>
                <button
                  type="button"
                  onClick={function () {
                    setModFrom(routeFrom);
                    setModTo(routeTo);
                    setModDate(routeDate);
                    setModError('');
                    setIsModifyOpen(true);
                  }}
                  className="px-5 py-2.5 rounded-[10px] bg-sakura-btn text-on-sakura-btn font-label text-label-lg hover:bg-[#D94A0D] transition-colors"
                >
                  Modify Search
                </button>
              </div>
            ) : filteredBuses.length === 0 ? (
              <div className="bg-surface rounded-xl border border-border-pink p-12 text-center flex flex-col items-center gap-4">
                <span className="w-14 h-14 rounded-full bg-soft-pink text-on-soft-pink flex items-center justify-center">
                  <span className="material-symbols-outlined text-headline-lg">
                    filter_alt_off
                  </span>
                </span>
                <h3 className="font-headline text-headline-md text-dark-rose">
                  No buses match your filters
                </h3>
                <p className="font-body text-body-md text-secondary-text max-w-md">
                  Try expanding your price range, clearing departure or arrival time
                  filters, or lowering minimum seats.
                </p>
                <button
                  type="button"
                  onClick={resetAllFilters}
                  className="px-5 py-2.5 rounded-DEFAULT bg-sakura-btn text-on-sakura-btn font-label text-label-lg hover:bg-deep-sakura hover:text-on-deep-sakura"
                >
                  Reset All Filters
                </button>
              </div>
            ) : (
              <div className="flex flex-col gap-4">
                {filteredBuses.map(function (bus) {
                  const seatBadgeClass =
                    bus.availableSeats <= 5
                      ? 'bg-warning-soft text-on-warning-soft'
                      : 'bg-success-soft text-on-success-soft';

                  return (
                    <article
                      key={bus.id}
                      className="bg-white rounded-[12px] border border-[#E5E2DE] shadow-sm p-6 flex flex-col gap-4 hover:shadow-md transition-all duration-200"
                    >
                      <header className="flex flex-wrap items-start justify-between gap-4">
                        <div>
                          <div className="flex flex-wrap items-center gap-2.5">
                            <h3 className="font-title text-title-md text-dark-rose">
                              {bus.operatorName}
                            </h3>
                            <span className="px-2 py-0.5 rounded bg-background-pink border border-border-pink font-mono text-mono-md text-secondary-text">
                              {bus.busNumber}
                            </span>
                            <span className="px-2 py-0.5 rounded-full bg-soft-pink text-on-soft-pink font-label text-label-sm tabular-nums">
                              {bus.rating} ★
                            </span>
                          </div>
                          <p className="font-body text-body-md text-secondary-text mt-1">
                            {bus.busType}
                          </p>
                        </div>

                        <div className="text-right">
                          <span className="font-headline text-headline-md text-dark-rose tabular-nums">
                            ₹{bus.price.toLocaleString('en-IN')}
                          </span>
                          <p className="font-label text-label-sm text-secondary-text">
                            per seat
                          </p>
                        </div>
                      </header>

                      <div className="grid grid-cols-3 items-center gap-4 py-3 border-y border-border-pink">
                        <div>
                          <p className="font-title text-title-md text-main-text tabular-nums">
                            {bus.departureTime}
                          </p>
                          <p className="font-label text-label-sm text-secondary-text text-balance">
                            {bus.from} ({bus.depStop})
                          </p>
                        </div>
                        <div className="text-center flex flex-col items-center gap-1">
                          <span className="font-label text-label-sm text-secondary-text tabular-nums">
                            {bus.duration}
                          </span>
                          <div className="w-full max-w-32 h-px bg-border-pink" />
                        </div>
                        <div className="text-right">
                          <p className="font-title text-title-md text-main-text tabular-nums">
                            {bus.arrivalTime}
                          </p>
                          <p className="font-label text-label-sm text-secondary-text text-balance">
                            {bus.to} ({bus.arrStop})
                          </p>
                        </div>
                      </div>

                      <footer className="flex flex-wrap items-center justify-between gap-4">
                        <span
                          className={`inline-flex items-center px-3 py-1 rounded-full ${seatBadgeClass} font-label text-label-sm tabular-nums`}
                        >
                          {bus.availableSeats} seats available
                        </span>
                        <button
                          type="button"
                          onClick={function () {
                            handleSelectBus(bus);
                          }}
                          className="px-5 py-2.5 rounded-[10px] bg-sakura-btn text-on-sakura-btn font-label text-label-lg hover:bg-[#D94A0D] transition-all duration-200"
                        >
                          View Seats
                        </button>
                      </footer>
                    </article>
                  );
                })}
              </div>
            ))}
        </section>
      </div>

      {/* Modify Search Modal */}
      {isModifyOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-main-text/50"
          role="dialog"
          aria-modal="true"
          aria-labelledby="modify-modal-title"
          onClick={function () {
            setIsModifyOpen(false);
          }}
        >
          <div
            className="rounded-xl bg-surface text-main-text border border-border-pink shadow-xl p-6 max-w-lg w-full"
            onClick={function (e) {
              e.stopPropagation();
            }}
          >
            <header className="flex items-start justify-between gap-4 mb-4">
              <div>
                <h2
                  id="modify-modal-title"
                  className="font-headline text-headline-md text-dark-rose"
                >
                  Modify Journey Search
                </h2>
                <p className="font-body text-body-md text-secondary-text mt-1">
                  Update cities or travel date.
                </p>
              </div>
              <button
                type="button"
                aria-label="Close dialog"
                onClick={function () {
                  setIsModifyOpen(false);
                }}
                className="p-1.5 rounded-DEFAULT text-secondary-text hover:bg-background-pink"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </header>

            <div className="flex flex-col gap-4 mb-4">
              <LocationDropdown
                id="modal-from"
                label="From City or Stop"
                placeholder="Select departure stop"
                iconName="trip_origin"
                iconColorClass="text-[#E65313]"
                value={modFrom}
                options={STITCH_CITY_STOPS}
                emptyMessage="No matching departure stops found"
                onSelect={function (selected) {
                  setModFrom(selected);
                  setModError('');
                  const validDestinations = getDestinationStopsForSource(selected);
                  const stillValid = validDestinations.some(function (stop) {
                    return normalizeCityName(stop) === normalizeCityName(modTo);
                  });
                  if (modTo && !stillValid) {
                    setModTo('');
                  }
                }}
                onClear={function () {
                  setModFrom('');
                  setModError('');
                }}
              />

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={function () {
                    const temp = modFrom;
                    setModFrom(modTo);
                    setModTo(temp);
                    setModError('');
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[10px] bg-[#FFF3F0] text-[#E65313] border border-[#E5E2DE] font-label text-label-sm hover:border-[#E65313] transition-colors"
                >
                  <span className="material-symbols-outlined text-body-md">
                    swap_vert
                  </span>
                  <span>Swap Cities</span>
                </button>
              </div>

              <LocationDropdown
                id="modal-to"
                label="To City or Stop"
                placeholder={
                  modFrom ? 'Select destination stop' : 'Select departure first'
                }
                iconName="location_on"
                iconColorClass="text-[#E65313]"
                value={modTo}
                options={getDestinationStopsForSource(modFrom)}
                disabledCity={modFrom}
                emptyMessage="No connected destination stops found"
                onSelect={function (selected) {
                  setModTo(selected);
                  setModError('');
                }}
                onClear={function () {
                  setModTo('');
                  setModError('');
                }}
              />

              <label className="flex flex-col gap-1">
                <span className="font-label text-label-lg text-main-text">
                  Journey Date
                </span>
                <input
                  type="date"
                  value={modDate}
                  onChange={function (e) {
                    setModDate(e.target.value);
                  }}
                  className="px-3.5 py-2.5 rounded-DEFAULT border border-border-pink bg-surface text-body-md focus:border-dark-rose focus:ring-2 focus:ring-dark-rose/20"
                />
              </label>

              {modError && (
                <div
                  role="alert"
                  className="px-3.5 py-2 rounded-DEFAULT bg-error-soft text-on-error-soft font-label text-label-sm"
                >
                  {modError}
                </div>
              )}
            </div>

            <footer className="flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={function () {
                  setIsModifyOpen(false);
                }}
                className="px-4 py-2 rounded-DEFAULT border border-border-pink bg-surface text-dark-rose font-label text-label-lg"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleApplyModal}
                className="px-4 py-2 rounded-DEFAULT bg-sakura-btn text-on-sakura-btn font-label text-label-lg hover:bg-deep-sakura hover:text-on-deep-sakura"
              >
                Update Results
              </button>
            </footer>
          </div>
        </div>
      )}
    </div>
  );
}

export default SearchResultsPage;
