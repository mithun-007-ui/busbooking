import { Link } from 'react-router-dom';
import { ROUTES } from '../constants/routes';
import { useBooking } from '../context/BookingContext';

function PaymentFailedPage() {
  const { bookingDraft } = useBooking();
  const intent = bookingDraft.paymentIntent || {
    totalPaid: 1313,
    method: 'UPI',
    txnId: 'TXN48291034',
  };

  return (
    <div className="min-h-screen flex flex-col bg-background-pink text-main-text font-body">
      {/* Task Flow Header */}
      <header className="sticky top-0 z-40 bg-surface text-main-text border-b border-border-pink shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <Link
              to={ROUTES.PAYMENT}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-DEFAULT bg-light-pink hover:bg-soft-pink font-label text-label-lg text-main-text"
            >
              <span className="material-symbols-outlined text-title-md">
                arrow_back
              </span>
              <span>Payment Options</span>
            </Link>
            <h1 className="font-title text-title-md text-main-text hidden sm:block">
              Payment Failed
            </h1>
          </div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-error-soft text-on-error-soft font-label text-label-sm">
            <span className="material-symbols-outlined text-label-lg">error</span>
            <span>Authorization Declined</span>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-2xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-12 flex items-center justify-center">
        <section className="w-full bg-surface rounded-xl border border-border-pink shadow-md p-6 sm:p-10 flex flex-col items-center text-center gap-6">
          <div className="w-16 h-16 rounded-full bg-error-soft text-on-error-soft flex items-center justify-center">
            <span className="material-symbols-outlined text-display-lg">cancel</span>
          </div>

          <div className="flex flex-col gap-2">
            <span className="inline-flex self-center px-3 py-1 rounded-full bg-error-soft text-on-error-soft font-mono text-mono-md">
              ERR_GATEWAY_TIMEOUT
            </span>
            <h2 className="font-headline text-headline-lg text-dark-rose">
              Payment Could Not Be Completed
            </h2>
            <p className="font-body text-body-lg text-secondary-text max-w-md">
              No amount was debited. If any funds were held by your bank, they will be
              automatically reversed within 3–5 business days.
            </p>
          </div>

          <div className="w-full bg-background-pink rounded-xl border border-border-pink p-5 flex flex-col gap-3 text-left">
            <div className="flex items-center justify-between gap-4 pb-3 border-b border-border-pink">
              <span className="font-label text-label-sm text-secondary-text">
                Attempted Amount
              </span>
              <span className="font-headline text-headline-md text-dark-rose tabular-nums">
                ₹{Number(intent.totalPaid || 1313).toLocaleString('en-IN')}
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-body-md">
              <div>
                <span className="font-label text-label-sm text-secondary-text">
                  Attempted Method
                </span>
                <p className="font-label text-label-lg text-main-text">
                  {intent.method}
                </p>
              </div>
              <div>
                <span className="font-label text-label-sm text-secondary-text">
                  Reference ID
                </span>
                <p className="font-mono text-mono-md text-main-text">
                  {intent.txnId}
                </p>
              </div>
            </div>
            <div className="pt-2 border-t border-border-pink">
              <p className="font-label text-label-sm text-dark-rose mb-1.5">
                Quick Troubleshooting Tips
              </p>
              <ul className="text-body-md text-secondary-text flex flex-col gap-1 list-disc list-inside">
                <li>Verify your UPI PIN, card expiry, or CVV details.</li>
                <li>
                  Ensure international or online e-commerce limits are enabled.
                </li>
                <li>Try switching to an alternate UPI app, card, or Net Banking.</li>
              </ul>
            </div>
          </div>

          <div className="w-full flex flex-col sm:flex-row items-center justify-center gap-3 pt-1">
            <Link
              to={ROUTES.RETRY_PAYMENT}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-DEFAULT bg-sakura-btn text-on-sakura-btn font-label text-label-lg shadow-sm hover:bg-deep-sakura hover:text-on-deep-sakura transition-colors"
            >
              <span className="material-symbols-outlined text-title-md">refresh</span>
              <span>Retry Payment</span>
            </Link>
            <Link
              to={ROUTES.PAYMENT}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 rounded-DEFAULT border border-border-pink bg-surface text-dark-rose font-label text-label-lg hover:bg-background-pink"
            >
              <span>Change Payment Method</span>
            </Link>
          </div>
        </section>
      </main>
    </div>
  );
}

export default PaymentFailedPage;
