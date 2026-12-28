import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ROUTES, getBookingDetailsPath } from '../constants/routes';
import { useData } from '../context/DataContext';

function BookingCancellationPage() {
  const { bookingId } = useParams();
  const { bookings, cancelBooking } = useData();

  const booking =
    bookings.find(function (b) {
      return b.id === bookingId;
    }) || bookings[0];

  const [reason, setReason] = useState('Change in travel plans');
  const [simulateFailure, setSimulateFailure] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [viewState, setViewState] = useState('form'); // 'form' | 'success' | 'error'

  if (!booking) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background-pink p-6">
        <div className="bg-surface rounded-lg border border-border-pink p-8 text-center flex flex-col gap-3">
          <h1 className="font-headline text-headline-md text-dark-rose">
            Booking not found
          </h1>
          <Link
            to={ROUTES.MY_BOOKINGS}
            className="px-5 py-2.5 rounded-DEFAULT bg-sakura-btn text-on-sakura-btn font-label text-label-lg"
          >
            Back to My Bookings
          </Link>
        </div>
      </div>
    );
  }

  const baseFare = Number(booking.baseFare || 1250);
  const serviceFee = Number(booking.serviceFee || 63);
  const cancelCharge = Math.round(baseFare * 0.5);
  const netRefund = Math.max(0, baseFare - cancelCharge);
  const refundRef = `RFD-${booking.id.replace(/\D/g, '').slice(-6) || '918340'}`;

  function handleConfirmCancel() {
    setIsModalOpen(false);
    if (simulateFailure) {
      setViewState('error');
      return;
    }

    cancelBooking(booking.id, reason);
    setViewState('success');
  }

  return (
    <div className="min-h-screen flex flex-col bg-background-pink text-main-text font-body">
      {/* Task Flow Header */}
      <header className="sticky top-0 z-40 bg-surface text-main-text border-b border-border-pink shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <Link
              to={getBookingDetailsPath(booking.id)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-DEFAULT bg-light-pink hover:bg-soft-pink font-label text-label-lg text-main-text"
            >
              <span className="material-symbols-outlined text-title-md">
                arrow_back
              </span>
              <span>Booking Details</span>
            </Link>
            <h1 className="font-title text-title-md text-main-text hidden sm:block">
              Cancel Booking
            </h1>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={function () {
                setSimulateFailure(function (prev) {
                  return !prev;
                });
              }}
              className="px-3 py-1.5 rounded-DEFAULT bg-light-pink hover:bg-soft-pink font-label text-label-sm text-main-text"
            >
              Simulate Failure: {simulateFailure ? 'ON' : 'OFF'}
            </button>
            <Link
              to={ROUTES.MY_BOOKINGS}
              className="font-label text-label-lg text-secondary-text hover:text-deep-sakura-pink"
            >
              My Bookings
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col gap-6">
        {viewState === 'success' && (
          <section className="bg-surface rounded-xl border border-border-pink shadow-md p-8 text-center flex flex-col items-center gap-4">
            <span className="w-16 h-16 rounded-full bg-success-soft text-on-success-soft flex items-center justify-center">
              <span
                className="material-symbols-outlined text-display-lg"
                style={{ fontVariationSettings: "'FILL' 1" }}
              >
                check_circle
              </span>
            </span>
            <span className="px-3 py-1 rounded-full bg-success-soft text-on-success-soft font-label text-label-sm">
              Cancellation Confirmed
            </span>
            <h2 className="font-headline text-headline-lg text-dark-rose">
              Booking Cancelled &amp; Refund Initiated
            </h2>
            <p className="font-body text-body-lg text-secondary-text max-w-lg">
              Booking <span className="font-mono text-dark-rose">{booking.id}</span>{' '}
              has been cancelled. A refund of{' '}
              <strong className="text-dark-rose tabular-nums">
                ₹{netRefund.toLocaleString('en-IN')}
              </strong>{' '}
              has been initiated under reference{' '}
              <span className="font-mono text-dark-rose">{refundRef}</span>.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <Link
                to={ROUTES.REFUND_STATUS}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-DEFAULT bg-sakura-btn text-on-sakura-btn font-label text-label-lg hover:bg-deep-sakura hover:text-on-deep-sakura transition-colors"
              >
                <span className="material-symbols-outlined text-title-md">
                  currency_rupee
                </span>
                <span>Track Refund Status</span>
              </Link>
              <Link
                to={ROUTES.MY_BOOKINGS}
                className="px-5 py-3 rounded-DEFAULT border border-border-pink bg-surface text-dark-rose font-label text-label-lg hover:bg-background-pink"
              >
                Back to My Bookings
              </Link>
            </div>
          </section>
        )}

        {viewState === 'error' && (
          <section className="bg-surface rounded-xl border border-error-red/40 shadow-md p-8 text-center flex flex-col items-center gap-4">
            <span className="w-16 h-16 rounded-full bg-error-soft text-on-error-soft flex items-center justify-center">
              <span className="material-symbols-outlined text-display-lg">error</span>
            </span>
            <span className="px-3 py-1 rounded-full bg-error-soft text-on-error-soft font-mono text-mono-md">
              ERR_CANCEL_WINDOW
            </span>
            <h2 className="font-headline text-headline-lg text-dark-rose">
              Cancellation Could Not Be Processed
            </h2>
            <p className="font-body text-body-lg text-secondary-text max-w-lg">
              We could not complete your cancellation request right now. Your ticket
              remains active and confirmed.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={function () {
                  setSimulateFailure(false);
                  setViewState('form');
                }}
                className="px-6 py-3 rounded-DEFAULT bg-sakura-btn text-on-sakura-btn font-label text-label-lg hover:bg-deep-sakura hover:text-on-deep-sakura"
              >
                Try Again
              </button>
              <Link
                to={ROUTES.HELP_SUPPORT}
                className="px-5 py-3 rounded-DEFAULT border border-border-pink bg-surface text-dark-rose font-label text-label-lg hover:bg-background-pink"
              >
                Contact Support
              </Link>
            </div>
          </section>
        )}

        {viewState === 'form' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left: Policy & Reason */}
            <section className="lg:col-span-7 flex flex-col gap-6">
              <article className="bg-surface rounded-xl border border-border-pink shadow-sm p-6 flex flex-col gap-3">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-border-pink">
                  <div>
                    <span className="font-label text-label-sm text-secondary-text">
                      Booking Reference
                    </span>
                    <p className="font-mono text-headline-md text-dark-rose">
                      {booking.id}
                    </p>
                  </div>
                  <span className="px-3 py-1 rounded-full bg-success-soft text-on-success-soft font-label text-label-sm">
                    Eligible for 90% Refund
                  </span>
                </div>
                <h2 className="font-title text-title-md text-dark-rose">
                  {booking.from} → {booking.to}
                </h2>
                <p className="font-body text-body-md text-secondary-text text-balance">
                  {booking.operatorName} • {booking.journeyDate} •{' '}
                  {booking.departureTime} → {booking.arrivalTime}
                </p>
                <p className="font-body text-body-md text-main-text">
                  Passengers:{' '}
                  <strong>
                    {(booking.passengers || [])
                      .map(function (p) {
                        return p.fullName;
                      })
                      .join(', ')}
                  </strong>{' '}
                  • Seats:{' '}
                  <span className="font-mono text-dark-rose">
                    {(booking.seats || []).join(', ')}
                  </span>
                </p>
              </article>

              <article className="bg-surface rounded-xl border border-border-pink shadow-sm p-6 flex flex-col gap-4">
                <h2 className="font-headline text-headline-md text-dark-rose">
                  NBS & KBS Travels Cancellation Policy
                </h2>
                <div className="overflow-x-auto rounded-lg border border-border-pink">
                  <table className="w-full text-left border-collapse">
                    <thead className="bg-soft-pink text-on-soft-pink font-label text-label-sm">
                      <tr>
                        <th className="px-4 py-2.5">Time Before Departure</th>
                        <th className="px-4 py-2.5">Cancellation Fee</th>
                        <th className="px-4 py-2.5">Refund %</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border-pink font-body text-body-md text-main-text">
                      <tr className="bg-soft-pink/30">
                        <td className="px-4 py-2.5 font-label text-label-lg text-dark-rose">
                          More than 24 hours (Your window)
                        </td>
                        <td className="px-4 py-2.5">10% of base fare</td>
                        <td className="px-4 py-2.5 font-label text-on-success-soft">
                          90%
                        </td>
                      </tr>
                      <tr>
                        <td className="px-4 py-2.5">12 to 24 hours</td>
                        <td className="px-4 py-2.5">25% of base fare</td>
                        <td className="px-4 py-2.5">75%</td>
                      </tr>
                      <tr>
                        <td className="px-4 py-2.5">2 to 12 hours</td>
                        <td className="px-4 py-2.5">50% of base fare</td>
                        <td className="px-4 py-2.5">50%</td>
                      </tr>
                      <tr>
                        <td className="px-4 py-2.5">Less than 2 hours</td>
                        <td className="px-4 py-2.5">100% (No refund)</td>
                        <td className="px-4 py-2.5 text-on-error-soft">0%</td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-label-lg text-main-text">
                    Reason for Cancellation (Optional)
                  </span>
                  <select
                    value={reason}
                    onChange={function (e) {
                      setReason(e.target.value);
                    }}
                    className="px-3.5 py-2.5 rounded-DEFAULT border border-border-pink bg-surface text-body-md focus:border-dark-rose"
                  >
                    <option value="Change in travel plans">
                      Change in travel plans
                    </option>
                    <option value="Booked a different departure time">
                      Booked a different departure time
                    </option>
                    <option value="Found an alternate mode of transport">
                      Found an alternate mode of transport
                    </option>
                    <option value="Personal or medical emergency">
                      Personal or medical emergency
                    </option>
                  </select>
                </label>
              </article>
            </section>

            {/* Right: Refund Breakdown & Actions */}
            <aside className="lg:col-span-5 bg-surface rounded-xl border border-border-pink shadow-sm overflow-hidden">
              <div className="bg-dark-rose text-on-dark-rose px-6 py-4">
                <h2 className="font-title text-title-md">
                  Refund Calculation Breakdown
                </h2>
              </div>
              <div className="p-6 flex flex-col gap-3.5">
                <div className="flex justify-between text-body-md">
                  <span className="text-secondary-text">Base Ticket Fare</span>
                  <span className="tabular-nums">
                    ₹{baseFare.toLocaleString('en-IN')}
                  </span>
                </div>
                <div className="flex justify-between text-body-md">
                  <span className="text-secondary-text">
                    GST &amp; Convenience Fee (Non-refundable)
                  </span>
                  <span className="tabular-nums">
                    ₹{serviceFee.toLocaleString('en-IN')}
                  </span>
                </div>
                <div className="flex justify-between text-body-md text-on-error-soft">
                  <span>Cancellation Charge (10% of Base Fare)</span>
                  <span className="tabular-nums">
                    - ₹{cancelCharge.toLocaleString('en-IN')}
                  </span>
                </div>
                <hr className="border-border-pink" />
                <div className="flex justify-between items-center">
                  <span className="font-title text-title-md text-dark-rose">
                    Net Refundable Amount
                  </span>
                  <span className="font-headline text-headline-md text-dark-rose tabular-nums">
                    ₹{netRefund.toLocaleString('en-IN')}
                  </span>
                </div>
                <p className="font-body text-body-md text-secondary-text bg-background-pink rounded-lg border border-border-pink p-3 text-balance">
                  Refund will be credited to your original{' '}
                  <strong>{booking.paymentMethod || 'UPI / Card'}</strong> within 3–5
                  business days.
                </p>

                <div className="flex flex-col gap-3 pt-2">
                  <button
                    type="button"
                    onClick={function () {
                      setIsModalOpen(true);
                    }}
                    className="w-full py-3 px-5 rounded-DEFAULT bg-error-red text-on-error-red font-label text-label-lg hover:opacity-90 transition-opacity"
                  >
                    Cancel Booking
                  </button>
                  <Link
                    to={getBookingDetailsPath(booking.id)}
                    className="w-full py-3 px-5 rounded-DEFAULT border border-border-pink bg-surface text-dark-rose font-label text-label-lg text-center hover:bg-background-pink"
                  >
                    Go Back
                  </Link>
                </div>
              </div>
            </aside>
          </div>
        )}
      </main>

      {/* Confirmation Modal */}
      {isModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-main-text/50"
          role="alertdialog"
          aria-modal="true"
          aria-labelledby="cancel-modal-title"
          onClick={function () {
            setIsModalOpen(false);
          }}
        >
          <div
            className="rounded-xl bg-surface text-main-text border border-border-pink shadow-xl p-6 max-w-md w-full"
            onClick={function (e) {
              e.stopPropagation();
            }}
          >
            <header className="flex items-center gap-3 mb-3">
              <span className="w-10 h-10 rounded-full bg-error-soft text-error-red flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined">warning</span>
              </span>
              <h2
                id="cancel-modal-title"
                className="font-headline text-headline-md text-dark-rose"
              >
                Confirm Booking Cancellation?
              </h2>
            </header>
            <p className="font-body text-body-md text-secondary-text mb-6">
              This will permanently cancel booking{' '}
              <span className="font-mono text-dark-rose">{booking.id}</span>, release{' '}
              Seats {(booking.seats || []).join(', ')}, and initiate a refund of{' '}
              <strong className="text-dark-rose">
                ₹{netRefund.toLocaleString('en-IN')}
              </strong>
              .
            </p>
            <footer className="flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={function () {
                  setIsModalOpen(false);
                }}
                className="px-4 py-2 rounded-DEFAULT border border-border-pink bg-surface text-dark-rose font-label text-label-lg hover:bg-background-pink"
              >
                Go Back
              </button>
              <button
                type="button"
                onClick={handleConfirmCancel}
                className="px-5 py-2 rounded-DEFAULT bg-error-red text-on-error-red font-label text-label-lg hover:opacity-90"
              >
                Confirm Cancellation
              </button>
            </footer>
          </div>
        </div>
      )}
    </div>
  );
}

export default BookingCancellationPage;
