import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import SakuraBlossom from '../components/common/SakuraBlossom';
import { ROUTES } from '../constants/routes';
import { useData } from '../context/DataContext';

function DigitalTicketPage() {
  const { bookingId } = useParams();
  const { bookings } = useData();
  const [toastMsg, setToastMsg] = useState('');

  const booking =
    bookings.find(function (b) {
      return b.id === bookingId;
    }) || bookings[0];

  if (!booking) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background-pink p-6">
        <div className="bg-surface rounded-lg border border-border-pink p-8 text-center flex flex-col gap-3">
          <h1 className="font-headline text-headline-md text-dark-rose">
            Ticket not found
          </h1>
          <Link
            to={ROUTES.MY_BOOKINGS}
            className="px-5 py-2.5 rounded-DEFAULT bg-sakura-btn text-on-sakura-btn font-label text-label-lg"
          >
            My Bookings
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-background-pink text-main-text font-body">
      {/* Task Flow Header */}
      <header className="sticky top-0 z-40 bg-surface text-main-text border-b border-border-pink shadow-sm no-print">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <Link
              to={ROUTES.BOOKING_CONFIRMATION}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-DEFAULT bg-light-pink hover:bg-soft-pink font-label text-label-lg text-main-text"
            >
              <span className="material-symbols-outlined text-title-md">
                arrow_back
              </span>
              <span>Confirmation</span>
            </Link>
            <h1 className="font-title text-title-md text-main-text hidden sm:block">
              Digital Bus Ticket
            </h1>
          </div>
          <Link
            to={ROUTES.MY_BOOKINGS}
            className="font-label text-label-lg text-secondary-text hover:text-deep-sakura-pink"
          >
            My Bookings
          </Link>
        </div>
      </header>

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col gap-6">
        {toastMsg && (
          <div
            role="status"
            className="rounded-xl bg-success-soft border border-success-green/30 px-4 py-3 text-on-success-soft flex items-center justify-between gap-3 shadow-sm no-print"
          >
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-title-md">
                check_circle
              </span>
              <span className="font-label text-label-lg">{toastMsg}</span>
            </div>
            <button
              type="button"
              onClick={function () {
                setToastMsg('');
              }}
              className="font-label text-label-sm underline"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Boarding Pass / Digital Ticket Card */}
        <article className="bg-surface rounded-xl border border-border-pink shadow-md overflow-hidden">
          <div className="bg-dark-rose text-on-dark-rose px-6 py-5 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <span
                className="w-10 h-10 rounded-full bg-soft-pink flex items-center justify-center shrink-0"
                aria-hidden="true"
              >
                <SakuraBlossom className="w-5 h-5" />
              </span>
              <div>
                <p className="font-headline text-headline-md text-on-dark-rose">
                  NBS & KBS Travels
                </p>
                <p className="font-label text-label-sm text-soft-pink">
                  Official Digital E-Ticket
                </p>
              </div>
            </div>
            <div className="flex flex-col sm:items-end gap-1">
              <span className="font-label text-label-sm text-soft-pink">
                Booking ID (PNR)
              </span>
              <span className="font-mono text-headline-md text-sakura-pink tabular-nums">
                {booking.id}
              </span>
            </div>
          </div>

          <div className="p-6 flex flex-col gap-6">
            {/* Route & Timings */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5 pb-6 border-b border-dashed border-border-pink items-center">
              <div>
                <span className="font-label text-label-sm text-secondary-text">
                  From
                </span>
                <p className="font-headline text-headline-md text-dark-rose mt-0.5">
                  {booking.from}
                </p>
                <p className="font-title text-title-md text-main-text tabular-nums">
                  {booking.departureTime}
                </p>
                <p className="font-body text-body-md text-secondary-text mt-1 text-balance">
                  Boarding: {booking.boardingPoint || booking.from}
                </p>
              </div>

              <div className="md:text-center flex flex-col items-start md:items-center gap-1.5">
                <span className="px-3 py-1 rounded-full bg-soft-pink text-on-soft-pink font-label text-label-sm">
                  {booking.journeyDate}
                </span>
                <div className="flex items-center gap-2 text-dark-rose">
                  <span className="w-2 h-2 rounded-full bg-sakura-btn" />
                  <span className="w-16 h-px bg-border-pink" />
                  <span className="material-symbols-outlined text-title-md">
                    directions_bus
                  </span>
                  <span className="w-16 h-px bg-border-pink" />
                  <span className="w-2 h-2 rounded-full bg-dark-rose" />
                </div>
                <p className="font-label text-label-lg text-dark-rose">
                  {booking.operatorName}
                </p>
                <p className="font-body text-body-md text-secondary-text">
                  {booking.busType}
                </p>
              </div>

              <div className="md:text-right">
                <span className="font-label text-label-sm text-secondary-text">
                  To
                </span>
                <p className="font-headline text-headline-md text-dark-rose mt-0.5">
                  {booking.to}
                </p>
                <p className="font-title text-title-md text-main-text tabular-nums">
                  {booking.arrivalTime}
                </p>
                <p className="font-body text-body-md text-secondary-text mt-1 text-balance">
                  Dropping: {booking.droppingPoint || booking.to}
                </p>
              </div>
            </div>

            {/* Passenger Table + QR */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
              <div className="md:col-span-8 flex flex-col gap-4">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="font-title text-title-md text-dark-rose">
                    Passenger &amp; Seat Details
                  </h2>
                  <span className="px-3 py-1 rounded-full bg-success-soft text-on-success-soft font-label text-label-sm">
                    Paid • {booking.status}
                  </span>
                </div>

                <div className="overflow-x-auto rounded-lg border border-border-pink">
                  <table className="w-full text-left border-collapse">
                    <thead className="bg-soft-pink text-on-soft-pink font-label text-label-sm">
                      <tr>
                        <th className="px-4 py-2.5">Passenger Name</th>
                        <th className="px-4 py-2.5">Age / Gender</th>
                        <th className="px-4 py-2.5">Seat</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border-pink font-body text-body-md text-main-text">
                      {(booking.passengers || []).map(function (pax, idx) {
                        return (
                          <tr key={`${pax.seatNumber}-${idx}`}>
                            <td className="px-4 py-3 font-label text-label-lg">
                              {pax.fullName}
                            </td>
                            <td className="px-4 py-3">
                              {pax.age} / {pax.gender}
                            </td>
                            <td className="px-4 py-3">
                              <span className="px-2.5 py-0.5 rounded bg-sakura-btn text-on-sakura-btn font-mono text-mono-md">
                                {pax.seatNumber}
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-1 text-body-md text-secondary-text">
                  <span>
                    Service ID:{' '}
                    <strong className="font-mono text-dark-rose">
                      {booking.busNumber || booking.busId}
                    </strong>
                  </span>
                  <span>
                    Total Paid:{' '}
                    <strong className="font-title text-dark-rose tabular-nums">
                      ₹{Number(booking.totalFare || 0).toLocaleString('en-IN')}
                    </strong>{' '}
                    ({booking.paymentMethod || 'UPI'})
                  </span>
                </div>
              </div>

              {/* QR Placeholder */}
              <div className="md:col-span-4 bg-background-pink rounded-xl border border-border-pink p-4 flex flex-col items-center text-center gap-2">
                <svg
                  width="124"
                  height="124"
                  viewBox="0 0 124 124"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  aria-label="Ticket Verification QR Code"
                >
                  <rect width="124" height="124" rx="8" fill="#FFFFFF" />
                  <rect x="10" y="10" width="32" height="32" rx="4" stroke="#202020" strokeWidth="5" />
                  <rect x="19" y="19" width="14" height="14" rx="2" fill="#E65313" />
                  <rect x="82" y="10" width="32" height="32" rx="4" stroke="#202020" strokeWidth="5" />
                  <rect x="91" y="19" width="14" height="14" rx="2" fill="#E65313" />
                  <rect x="10" y="82" width="32" height="32" rx="4" stroke="#202020" strokeWidth="5" />
                  <rect x="19" y="91" width="14" height="14" rx="2" fill="#E65313" />
                  <rect x="52" y="14" width="8" height="8" fill="#202020" />
                  <rect x="64" y="14" width="8" height="8" fill="#202020" />
                  <rect x="52" y="28" width="16" height="8" fill="#E65313" />
                  <rect x="14" y="52" width="14" height="8" fill="#202020" />
                  <rect x="34" y="52" width="10" height="10" fill="#E65313" />
                  <rect x="52" y="48" width="20" height="20" rx="3" fill="#202020" />
                  <rect x="78" y="52" width="12" height="8" fill="#202020" />
                  <rect x="98" y="52" width="12" height="14" fill="#E65313" />
                  <rect x="52" y="78" width="10" height="10" fill="#202020" />
                  <rect x="68" y="78" width="16" height="8" fill="#E65313" />
                  <rect x="92" y="78" width="18" height="10" fill="#202020" />
                  <rect x="52" y="96" width="18" height="14" fill="#202020" />
                  <rect x="78" y="94" width="12" height="16" fill="#E65313" />
                  <rect x="98" y="98" width="12" height="12" fill="#202020" />
                </svg>
                <span className="font-mono text-mono-md text-dark-rose">
                  {booking.id}
                </span>
                <span className="font-label text-label-sm text-secondary-text">
                  Scan at boarding point
                </span>
              </div>
            </div>
          </div>
        </article>

        {/* Action Bar */}
        <div className="flex flex-wrap items-center justify-center gap-3 no-print">
          <button
            type="button"
            onClick={function () {
              setToastMsg('Digital E-Ticket ready for offline boarding.');
            }}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-DEFAULT bg-sakura-btn text-on-sakura-btn font-label text-label-lg shadow-sm hover:bg-deep-sakura hover:text-on-deep-sakura transition-colors"
          >
            <span className="material-symbols-outlined text-title-md">download</span>
            <span>Download Ticket</span>
          </button>
          <button
            type="button"
            onClick={function () {
              window.print();
            }}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-DEFAULT border border-border-pink bg-surface text-dark-rose font-label text-label-lg hover:bg-background-pink"
          >
            <span className="material-symbols-outlined text-title-md">print</span>
            <span>Print Ticket</span>
          </button>
          <Link
            to={ROUTES.HOME}
            className="px-5 py-3 rounded-DEFAULT bg-soft-pink text-on-soft-pink font-label text-label-lg hover:bg-sakura-pink transition-colors"
          >
            Book Another Trip
          </Link>
        </div>
      </main>
    </div>
  );
}

export default DigitalTicketPage;
