import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import SakuraBlossom from '../components/common/SakuraBlossom';
import { ROUTES, getDigitalTicketPath } from '../constants/routes';
import { useAuth } from '../context/AuthContext';
import { useBooking } from '../context/BookingContext';
import { useData } from '../context/DataContext';

function PaymentSuccessfulPage() {
  const { currentUser } = useAuth();
  const { addBooking, bookings } = useData();
  const { bookingDraft, completeBooking } = useBooking();
  const savedOnceRef = useRef(false);

  const intent = bookingDraft.paymentIntent;
  const existingConfirmed = bookingDraft.confirmedBooking;

  const pnr =
    (intent && intent.pnr) ||
    (existingConfirmed && existingConfirmed.id) ||
    `SKR-${Math.floor(100000 + Math.random() * 900000)}`;
  const txnId =
    (intent && intent.txnId) ||
    (existingConfirmed && existingConfirmed.txnId) ||
    'TXN48291034';
  const methodLabel =
    (intent && (intent.methodLabel || intent.method)) ||
    (existingConfirmed && existingConfirmed.paymentMethod) ||
    'UPI';
  const totalPaid =
    (intent && intent.totalPaid) ||
    (existingConfirmed && existingConfirmed.totalFare) ||
    1313;

  useEffect(
    function () {
      if (savedOnceRef.current) return;
      savedOnceRef.current = true;

      if (!intent) return;

      const bus = intent.bus || {
        id: 'bus-202',
        operatorName: 'Sakura Executive Sleeper',
        busNumber: 'MH-04-SK-4412',
        busType: 'AC Sleeper',
        from: 'Mumbai',
        to: 'Pune',
        departureTime: '22:15',
        arrivalTime: '01:55',
      };

      const paxList =
        intent.passengers && intent.passengers.length > 0
          ? intent.passengers
          : [{ seatNumber: 'L2', fullName: 'Aarav Sharma', age: 28, gender: 'Male' }];

      const alreadyRecorded = bookings.some(function (b) {
        return b.id === pnr;
      });

      const bookingRecord = {
        id: pnr,
        txnId,
        userId: (currentUser && currentUser.id) || 'user-1',
        busId: bus.id,
        operatorName: bus.operatorName,
        busNumber: bus.busNumber,
        busType: bus.busType,
        from: bus.from,
        to: bus.to,
        journeyDate: intent.journeyDate || bookingDraft.journeyDate,
        departureTime: bus.departureTime,
        arrivalTime: bus.arrivalTime,
        boardingPoint: intent.boardingPoint || `${bus.from} (${bus.departureTime})`,
        droppingPoint: intent.droppingPoint || `${bus.to} (${bus.arrivalTime})`,
        seats: paxList.map(function (p) {
          return p.seatNumber;
        }),
        passengers: paxList,
        contactEmail:
          (intent.contactInfo && intent.contactInfo.email) || 'aarav.sharma@example.in',
        contactPhone: (intent.contactInfo && intent.contactInfo.phone) || '9876543210',
        paymentMethod: methodLabel,
        baseFare: intent.baseFare || Math.round(totalPaid / 1.05),
        serviceFee: intent.serviceFee || Math.round(totalPaid - totalPaid / 1.05),
        totalFare: totalPaid,
        status: 'Confirmed',
        paidAt: new Date().toLocaleString('en-IN', {
          day: '2-digit',
          month: 'short',
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
        }),
        createdAt: new Date().toISOString(),
      };

      if (!alreadyRecorded) {
        addBooking(bookingRecord);
      }
      completeBooking(bookingRecord);
    },
    [intent]
  );

  const paidAtText =
    (existingConfirmed && existingConfirmed.paidAt) ||
    new Date().toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });

  return (
    <div className="min-h-screen flex flex-col bg-background-pink text-main-text font-body">
      {/* Task Flow Header */}
      <header className="sticky top-0 z-40 bg-surface text-main-text border-b border-border-pink shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <Link to={ROUTES.HOME} className="flex items-center gap-2.5">
            <span
              className="w-9 h-9 rounded-full bg-light-pink flex items-center justify-center shrink-0"
              aria-hidden="true"
            >
              <SakuraBlossom className="w-5 h-5" />
            </span>
            <span className="font-headline text-headline-md text-main-text">
              NBS & KBS Travels
            </span>
          </Link>

          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-success-soft text-on-success-soft font-label text-label-sm">
            <span className="material-symbols-outlined text-label-lg">verified</span>
            <span>Payment Approved</span>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-2xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-12 flex items-center justify-center">
        <section className="w-full bg-surface rounded-xl border border-border-pink shadow-md p-6 sm:p-10 flex flex-col items-center text-center gap-6">
          <div className="w-16 h-16 rounded-full bg-success-soft text-on-success-soft flex items-center justify-center animate-sakura-check">
            <span
              className="material-symbols-outlined text-display-lg"
              style={{ fontVariationSettings: "'FILL' 1" }}
            >
              check_circle
            </span>
          </div>

          <div className="flex flex-col gap-2">
            <span className="inline-flex self-center px-3 py-1 rounded-full bg-success-soft text-on-success-soft font-label text-label-sm">
              Transaction Completed
            </span>
            <h1 className="font-headline text-headline-lg text-dark-rose">
              Payment Successful!
            </h1>
            <p className="font-body text-body-lg text-secondary-text max-w-md">
              Your payment has been received and your NBS & KBS Travels seat reservation
              is now confirmed.
            </p>
          </div>

          {/* Receipt Summary */}
          <div className="w-full bg-background-pink rounded-xl border border-border-pink p-5 flex flex-col gap-3 text-left">
            <div className="flex items-center justify-between gap-4 pb-3 border-b border-border-pink">
              <span className="font-label text-label-sm text-secondary-text">
                Amount Paid
              </span>
              <span className="font-headline text-headline-md text-dark-rose tabular-nums">
                ₹{Number(totalPaid).toLocaleString('en-IN')}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-body-md">
              <div>
                <span className="font-label text-label-sm text-secondary-text">
                  Transaction ID
                </span>
                <p className="font-mono text-mono-md text-main-text">{txnId}</p>
              </div>
              <div>
                <span className="font-label text-label-sm text-secondary-text">
                  Booking Reference (PNR)
                </span>
                <p className="font-mono text-mono-md text-dark-rose">{pnr}</p>
              </div>
              <div>
                <span className="font-label text-label-sm text-secondary-text">
                  Payment Method
                </span>
                <p className="font-label text-label-lg text-main-text">
                  {methodLabel}
                </p>
              </div>
              <div>
                <span className="font-label text-label-sm text-secondary-text">
                  Paid On
                </span>
                <p className="font-body text-body-md text-main-text tabular-nums">
                  {paidAtText}
                </p>
              </div>
            </div>
          </div>

          <div className="w-full flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <Link
              to={ROUTES.BOOKING_CONFIRMATION}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-DEFAULT bg-sakura-btn text-on-sakura-btn font-label text-label-lg shadow-sm hover:bg-deep-sakura hover:text-on-deep-sakura transition-colors"
            >
              <span>View Booking Confirmation</span>
              <span className="material-symbols-outlined text-title-md">
                arrow_forward
              </span>
            </Link>
            <Link
              to={getDigitalTicketPath(pnr)}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 rounded-DEFAULT border border-border-pink bg-surface text-dark-rose font-label text-label-lg hover:bg-background-pink"
            >
              <span className="material-symbols-outlined text-title-md">
                confirmation_number
              </span>
              <span>Open Digital Ticket</span>
            </Link>
          </div>
        </section>
      </main>
    </div>
  );
}

export default PaymentSuccessfulPage;
