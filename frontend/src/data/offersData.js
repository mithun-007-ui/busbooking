import { loadFromStorage } from '../services/storageService';

export const OFFERS_STORAGE_KEY = 'sakura_offers';

// Central mock offers dataset for NBS & KBS Travels (frontend demonstration only)
export const DEMO_OFFERS = [
  {
    id: 'offer-first10',
    title: 'First Journey Welcome Offer',
    code: 'FIRST10',
    discountType: 'percent',
    discountValue: 10,
    discountLabel: '10% OFF',
    minAmount: 500,
    maxDiscount: 200,
    description: 'Enjoy 10% off on your very first bus ticket booking with NBS & KBS Travels.',
    validFrom: '2026-01-01',
    validUntil: '2027-03-31',
    status: 'Active',
    firstTimeOnly: true,
    weekendOnly: false,
  },
  {
    id: 'offer-sakura15',
    title: 'Sakura Special Savings',
    code: 'SAKURA15',
    discountType: 'percent',
    discountValue: 15,
    discountLabel: '15% OFF',
    minAmount: 800,
    maxDiscount: 300,
    description: 'Get 15% instant discount on selected intercity AC Sleeper and Seater buses.',
    validFrom: '2026-01-01',
    validUntil: '2027-03-31',
    status: 'Active',
    firstTimeOnly: false,
    weekendOnly: false,
  },
  {
    id: 'offer-save100',
    title: 'Flat ₹100 Instant Off',
    code: 'SAVE100',
    discountType: 'fixed',
    discountValue: 100,
    discountLabel: '₹100 OFF',
    minAmount: 600,
    maxDiscount: 100,
    description: 'Save a flat ₹100 on eligible bus bookings of ₹600 or more.',
    validFrom: '2026-01-01',
    validUntil: '2027-03-31',
    status: 'Active',
    firstTimeOnly: false,
    weekendOnly: false,
  },
  {
    id: 'offer-weekend20',
    title: 'Weekend Getaway Deal',
    code: 'WEEKEND20',
    discountType: 'percent',
    discountValue: 20,
    discountLabel: '20% OFF',
    minAmount: 700,
    maxDiscount: 350,
    description: 'Travel on Saturday or Sunday and save 20% on your bus fare.',
    validFrom: '2026-01-01',
    validUntil: '2027-03-31',
    status: 'Active',
    firstTimeOnly: false,
    weekendOnly: true,
  },
  {
    id: 'offer-travel200',
    title: 'Long Route Saver',
    code: 'TRAVEL200',
    discountType: 'fixed',
    discountValue: 200,
    discountLabel: '₹200 OFF',
    minAmount: 1500,
    maxDiscount: 200,
    description: 'Get ₹200 flat off on group or long-distance bookings above ₹1,500.',
    validFrom: '2026-01-01',
    validUntil: '2027-03-31',
    status: 'Active',
    firstTimeOnly: false,
    weekendOnly: false,
  },
  {
    id: 'offer-festive25',
    title: 'Festive Season Bonanza',
    code: 'FESTIVE25',
    discountType: 'percent',
    discountValue: 25,
    discountLabel: '25% OFF',
    minAmount: 1000,
    maxDiscount: 400,
    description: 'Celebrate every journey with 25% off up to ₹400 on bookings of ₹1,000+.',
    validFrom: '2026-01-01',
    validUntil: '2027-03-31',
    status: 'Active',
    firstTimeOnly: false,
    weekendOnly: false,
  },
];

export function getStoredOffers() {
  return loadFromStorage(OFFERS_STORAGE_KEY, DEMO_OFFERS);
}

// Validate a coupon code and calculate the discount amount using simple if/else rules
export function validateAndCalculateCoupon(
  rawCode,
  ticketAmount,
  journeyDate,
  userBookings
) {
  const cleanCode = (rawCode || '').trim().toUpperCase();

  if (!cleanCode) {
    return { valid: false, message: 'Please enter a coupon code.' };
  }

  const offers = getStoredOffers();
  const offer = offers.find(function (item) {
    return item.code === cleanCode;
  });

  if (!offer) {
    return {
      valid: false,
      message: 'Invalid coupon code. Please check the available offers.',
    };
  }

  if (offer.status && offer.status !== 'Active') {
    return {
      valid: false,
      message: `Coupon ${offer.code} is currently inactive.`,
    };
  }

  // Check offer validity dates
  const todayStr = new Date().toISOString().slice(0, 10);
  if (offer.validFrom && todayStr < offer.validFrom) {
    return {
      valid: false,
      message: `Coupon ${offer.code} starts on ${offer.validFrom}.`,
    };
  }
  if (todayStr > offer.validUntil) {
    return {
      valid: false,
      message: `Coupon ${offer.code} has expired.`,
    };
  }

  if (journeyDate && journeyDate > offer.validUntil) {
    return {
      valid: false,
      message: `Coupon ${offer.code} is valid only for journeys up to ${offer.validUntil}.`,
    };
  }

  // Check minimum booking amount
  if (ticketAmount < offer.minAmount) {
    return {
      valid: false,
      message: `Minimum booking amount of ₹${offer.minAmount.toLocaleString('en-IN')} is required for ${offer.code}.`,
    };
  }

  // Check weekend-only requirement (Saturday = 6, Sunday = 0)
  if (offer.weekendOnly) {
    if (!journeyDate) {
      return {
        valid: false,
        message: 'Please select a Saturday or Sunday journey date for WEEKEND20.',
      };
    }
    const dayOfWeek = new Date(`${journeyDate}T00:00:00`).getDay();
    if (dayOfWeek !== 0 && dayOfWeek !== 6) {
      return {
        valid: false,
        message: 'WEEKEND20 is valid only for Saturday or Sunday journeys.',
      };
    }
  }

  // Check first-time booking requirement
  if (offer.firstTimeOnly && Array.isArray(userBookings)) {
    const hasPreviousBooking = userBookings.some(function (booking) {
      return booking.status !== 'Cancelled';
    });
    if (hasPreviousBooking) {
      return {
        valid: false,
        message: 'FIRST10 is valid only for first-time bookings.',
      };
    }
  }

  // Calculate discount amount
  let discountAmount = 0;
  if (offer.discountType === 'percent') {
    discountAmount = Math.round((ticketAmount * offer.discountValue) / 100);
  } else {
    discountAmount = offer.discountValue;
  }

  // Respect maximum discount limit and ensure final amount is never negative
  if (offer.maxDiscount && discountAmount > offer.maxDiscount) {
    discountAmount = offer.maxDiscount;
  }
  if (discountAmount > ticketAmount) {
    discountAmount = ticketAmount;
  }

  const finalAmount = Math.max(0, ticketAmount - discountAmount);

  return {
    valid: true,
    offer: offer,
    discountAmount: discountAmount,
    finalAmount: finalAmount,
    message: `Coupon ${offer.code} applied! You saved ₹${discountAmount.toLocaleString('en-IN')}.`,
  };
}
