export const INITIAL_NOTIFICATIONS = [
  {
    id: 'notif-1',
    title: 'Booking Confirmed — SKR-884920',
    message:
      'Your Mumbai to Pune AC Sleeper trip on 19 Dec 2026 is confirmed. Boarding starts at Borivali East at 22:00.',
    category: 'Booking',
    timeAgo: '2 hours ago',
    isRead: false,
    relatedBookingId: 'SKR-884920',
  },
  {
    id: 'notif-2',
    title: 'Boarding Gate & Coach Details Ready',
    message:
      'Coach MH-04-SK-4412 has been assigned to your journey. Track live coach location 45 mins before departure.',
    category: 'Trip Alert',
    timeAgo: 'Yesterday',
    isRead: false,
    relatedBookingId: 'SKR-884920',
  },
  {
    id: 'notif-3',
    title: 'Refund Initiated for SKR-884908',
    message:
      'A refund of ₹558 for your cancelled Chennai → Pondicherry trip has been initiated to your UPI account.',
    category: 'Refund',
    timeAgo: '3 days ago',
    isRead: true,
    relatedBookingId: 'SKR-884908',
  },
  {
    id: 'notif-4',
    title: 'Sakura Winter Offer: Flat 10% Off',
    message:
      'Use code SAKURA10 at checkout on any AC Sleeper or Seater route across India.',
    category: 'Promo',
    timeAgo: '5 days ago',
    isRead: true,
    relatedBookingId: null,
  },
];

export const INITIAL_REFUNDS = [
  {
    id: 'RF-2026-9914',
    bookingId: 'SKR-884908',
    route: 'Chennai → Pondicherry',
    travelDate: '2026-12-18',
    paidAmount: 620,
    cancellationFee: 62,
    refundAmount: 558,
    paymentMethod: 'UPI — aarav@okaxis',
    status: 'Processed',
    currentStep: 3,
    initiatedDate: '2026-12-15',
    expectedDate: '2026-12-18',
  },
  {
    id: 'RF-2026-9802',
    bookingId: 'SKR-2026-2744',
    route: 'Chennai → Trichy',
    travelDate: '2026-10-05',
    paidAmount: 567,
    cancellationFee: 57,
    refundAmount: 510,
    paymentMethod: 'HDFC Debit Card •••• 4821',
    status: 'Credited',
    currentStep: 4,
    initiatedDate: '2026-10-03',
    expectedDate: '2026-10-06',
  },
];
