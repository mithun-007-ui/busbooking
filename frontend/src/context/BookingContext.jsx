import { useContext, useEffect, useState } from 'react';
import { BookingContext } from './contextInstances';
import {
  STORAGE_KEYS,
  loadFromStorage,
  saveToStorage,
} from '../services/storageService';
import { getTodayDateString } from '../utils/formatters';

export const MAX_SEATS_PER_BOOKING = 6;

function getDefaultTomorrow() {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return d.toISOString().split('T')[0];
}

const EMPTY_DRAFT = {
  searchFrom: 'Mumbai — Borivali East',
  searchTo: 'Pune — Wakad Flyover',
  selectedBusId: 'bus-202',
  selectedBus: null,
  journeyDate: getDefaultTomorrow(),
  selectedSeats: [],
  boardingPoint: '',
  droppingPoint: '',
  passengers: [],
  contactInfo: { email: 'aarav.sharma@example.in', phone: '9876543210' },
  promoCode: '',
  paymentIntent: null,
  confirmedBooking: null,
};

export function BookingProvider({ children }) {
  const [bookingDraft, setBookingDraft] = useState(function () {
    return loadFromStorage(STORAGE_KEYS.BOOKING_DRAFT, EMPTY_DRAFT);
  });

  useEffect(
    function () {
      saveToStorage(STORAGE_KEYS.BOOKING_DRAFT, bookingDraft);
    },
    [bookingDraft]
  );

  function setSearchCriteria(from, to, journeyDate) {
    setBookingDraft(function (prev) {
      return {
        ...prev,
        searchFrom: from,
        searchTo: to,
        journeyDate: journeyDate || prev.journeyDate || getTodayDateString(),
      };
    });
  }

  function selectBusForBooking(bus, journeyDate, routeFrom, routeTo) {
    const targetDate = journeyDate || bookingDraft.journeyDate || getDefaultTomorrow();

    setBookingDraft(function (prev) {
      const isSameSelection =
        prev.selectedBusId === bus.id && prev.journeyDate === targetDate;

      if (isSameSelection) {
        return {
          ...prev,
          selectedBus: bus,
          searchFrom: routeFrom || prev.searchFrom,
          searchTo: routeTo || prev.searchTo,
          boardingPoint: prev.boardingPoint || '',
          droppingPoint: prev.droppingPoint || '',
        };
      }

      return {
        ...prev,
        selectedBusId: bus.id,
        selectedBus: bus,
        searchFrom: routeFrom || bus.from,
        searchTo: routeTo || bus.to,
        journeyDate: targetDate,
        selectedSeats: [],
        boardingPoint: '',
        droppingPoint: '',
        passengers: [],
      };
    });
  }

  function toggleSeat(seat) {
    if (seat.isBooked) {
      return { ok: false, reason: 'booked' };
    }

    const existingIndex = bookingDraft.selectedSeats.findIndex(function (item) {
      return item.id === seat.id;
    });

    if (
      existingIndex === -1 &&
      bookingDraft.selectedSeats.length >= MAX_SEATS_PER_BOOKING
    ) {
      return { ok: false, reason: 'limit' };
    }

    setBookingDraft(function (prev) {
      const nextSeats =
        existingIndex !== -1
          ? prev.selectedSeats.filter(function (item) {
              return item.id !== seat.id;
            })
          : [...prev.selectedSeats, seat];

      return {
        ...prev,
        selectedSeats: nextSeats,
      };
    });

    return existingIndex !== -1
      ? { ok: true, reason: 'removed' }
      : { ok: true, reason: 'added' };
  }

  function setSelectedSeatsList(seats) {
    setBookingDraft(function (prev) {
      return { ...prev, selectedSeats: seats };
    });
  }

  function setBoardingAndDropping(boardingPoint, droppingPoint) {
    setBookingDraft(function (prev) {
      return {
        ...prev,
        boardingPoint,
        droppingPoint,
      };
    });
  }

  function savePassengerDetails(passengers, contactInfo) {
    setBookingDraft(function (prev) {
      return {
        ...prev,
        passengers,
        contactInfo,
      };
    });
  }

  function setPaymentIntent(intent) {
    setBookingDraft(function (prev) {
      return {
        ...prev,
        paymentIntent: intent,
      };
    });
  }

  function applyPromoCode(code) {
    const cleanCode = code.trim().toUpperCase();
    if (cleanCode === 'SAKURA10') {
      setBookingDraft(function (prev) {
        return { ...prev, promoCode: cleanCode };
      });
      return { valid: true, message: '10% Sakura discount applied!' };
    }

    return {
      valid: false,
      message: 'Invalid code. Try SAKURA10 for 10% off your base fare.',
    };
  }

  function setSelectedCouponCode(code) {
    setBookingDraft(function (prev) {
      return { ...prev, promoCode: (code || '').trim().toUpperCase() };
    });
  }

  function clearPromoCode() {
    setBookingDraft(function (prev) {
      return { ...prev, promoCode: '' };
    });
  }

  function completeBooking(confirmedBooking) {
    setBookingDraft(function (prev) {
      return {
        ...EMPTY_DRAFT,
        searchFrom: prev.searchFrom,
        searchTo: prev.searchTo,
        confirmedBooking,
      };
    });
  }

  function clearBookingDraft() {
    setBookingDraft(EMPTY_DRAFT);
  }

  const baseFare = bookingDraft.selectedSeats.reduce(function (sum, seat) {
    return sum + (seat.price || 0);
  }, 0);

  const discountAmount =
    bookingDraft.promoCode === 'SAKURA10' ? Math.round(baseFare * 0.1) : 0;
  const serviceFee = Math.round(baseFare * 0.05);
  const totalFare = Math.max(0, baseFare - discountAmount + serviceFee);

  const contextValue = {
    bookingDraft,
    baseFare,
    discountAmount,
    serviceFee,
    totalFare,
    setSearchCriteria,
    selectBusForBooking,
    toggleSeat,
    setSelectedSeatsList,
    setBoardingAndDropping,
    savePassengerDetails,
    setPaymentIntent,
    setSelectedCouponCode,
    applyPromoCode,
    clearPromoCode,
    completeBooking,
    clearBookingDraft,
  };

  return (
    <BookingContext.Provider value={contextValue}>
      {children}
    </BookingContext.Provider>
  );
}

export function useBooking() {
  const context = useContext(BookingContext);
  if (!context) {
    throw new Error('useBooking must be used inside a BookingProvider');
  }
  return context;
}
