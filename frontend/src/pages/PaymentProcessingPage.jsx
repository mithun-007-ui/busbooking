import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ROUTES } from '../constants/routes';
import { useBooking } from '../context/BookingContext';

function PaymentProcessingPage() {
  const { bookingDraft } = useBooking();
  const [gatewayReady, setGatewayReady] = useState(false);

  const intent = bookingDraft.paymentIntent || {
    method: 'UPI',
    totalPaid: 1313,
    txnId: 'TXN48291034',
    simulateFailure: false,
    bus: { from: 'Mumbai', to: 'Pune' },
  };

  useEffect(function () {
    const timer = setTimeout(function () {
      setGatewayReady(true);
    }, 900);
    return function () {
      clearTimeout(timer);
    };
  }, []);

  const routeLabel = intent.bus
    ? `${intent.bus.from} → ${intent.bus.to}`
    : 'Mumbai → Pune';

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
              <span>Back</span>
            </Link>
            <h1 className="font-title text-title-md text-main-text hidden sm:block">
              Processing Payment
            </h1>
          </div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-success-soft text-on-success-soft font-label text-label-sm">
            <span className="material-symbols-outlined text-label-lg">lock</span>
            <span>256-Bit Encrypted Checkout</span>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-2xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-12 flex items-center justify-center">
        <section className="w-full bg-surface rounded-xl border border-border-pink shadow-md p-6 sm:p-10 flex flex-col items-center text-center gap-6">
          {/* Animated Spinner */}
          <div className="relative w-24 h-24 flex items-center justify-center">
            <div className="absolute inset-0 rounded-full border-4 border-soft-pink" />
            <div className="absolute inset-0 rounded-full border-4 border-transparent border-t-sakura-btn border-r-dark-rose animate-spin" />
            <span className="w-14 h-14 rounded-full bg-soft-pink flex items-center justify-center">
              <span className="material-symbols-outlined text-headline-md text-dark-rose">
                payments
              </span>
            </span>
          </div>

          <div className="flex flex-col gap-2">
            <h2 className="font-headline text-headline-lg text-dark-rose">
              Authorizing Your Payment
            </h2>
            <p className="font-body text-body-lg text-secondary-text max-w-md text-balance">
              Connecting securely to the payment gateway for{' '}
              <span className="font-label text-dark-rose tabular-nums">
                ₹{Number(intent.totalPaid || 1313).toLocaleString('en-IN')}
              </span>{' '}
              via <span className="font-label text-dark-rose">{intent.method}</span>.
            </p>
          </div>

          {/* Step Tracker */}
          <ol className="w-full max-w-md bg-background-pink rounded-xl border border-border-pink p-4 flex flex-col gap-3 text-left">
            <li className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="w-6 h-6 rounded-full bg-success-soft text-on-success-soft flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-label-lg">check</span>
                </span>
                <span className="font-label text-label-lg text-main-text">
                  Booking details verified
                </span>
              </div>
              <span className="font-mono text-mono-md text-on-success-soft">Done</span>
            </li>

            <li className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span
                  className={
                    gatewayReady
                      ? 'w-6 h-6 rounded-full bg-success-soft text-on-success-soft flex items-center justify-center shrink-0'
                      : 'w-6 h-6 rounded-full bg-soft-pink text-dark-rose flex items-center justify-center shrink-0'
                  }
                >
                  <span className="material-symbols-outlined text-label-lg">
                    {gatewayReady ? 'check' : 'sync'}
                  </span>
                </span>
                <span className="font-label text-label-lg text-main-text">
                  Contacting payment gateway
                </span>
              </div>
              <span
                className={
                  gatewayReady
                    ? 'font-mono text-mono-md text-on-success-soft'
                    : 'font-mono text-mono-md text-dark-rose'
                }
              >
                {gatewayReady ? 'Ready' : 'In progress'}
              </span>
            </li>

            <li className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="w-6 h-6 rounded-full bg-soft-pink text-secondary-text flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-label-lg">
                    confirmation_number
                  </span>
                </span>
                <span className="font-label text-label-lg text-secondary-text">
                  Issuing NBS & KBS Travels PNR
                </span>
              </div>
              <span
                className={
                  gatewayReady
                    ? 'font-mono text-mono-md text-dark-rose'
                    : 'font-mono text-mono-md text-secondary-text'
                }
              >
                {gatewayReady ? 'Awaiting action' : 'Pending'}
              </span>
            </li>
          </ol>

          {/* Prototype Outcome Controls */}
          <div className="w-full pt-4 border-t border-border-pink flex flex-col gap-3">
            <p className="font-body text-body-md text-secondary-text">
              {intent.simulateFailure
                ? 'Failure simulation was enabled on the previous screen — choose Payment Failure or override with Success:'
                : 'Choose a prototype payment outcome to continue the checkout flow:'}
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
              <Link
                to={ROUTES.PAYMENT_SUCCESS}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-DEFAULT bg-sakura-btn text-on-sakura-btn font-label text-label-lg shadow-sm hover:bg-deep-sakura hover:text-on-deep-sakura transition-colors"
              >
                <span className="material-symbols-outlined text-title-md">
                  check_circle
                </span>
                <span>Simulate Payment Success</span>
              </Link>
              <Link
                to={ROUTES.PAYMENT_FAILED}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 rounded-DEFAULT border border-error-red/40 bg-error-soft text-on-error-soft font-label text-label-lg hover:bg-error-red hover:text-on-dark-rose transition-colors"
              >
                <span className="material-symbols-outlined text-title-md">error</span>
                <span>Simulate Payment Failure</span>
              </Link>
            </div>
          </div>

          <p className="font-label text-label-sm text-secondary-text">
            Reference:{' '}
            <span className="font-mono text-dark-rose">{intent.txnId}</span> • Route:{' '}
            <span className="text-main-text">{routeLabel}</span>
          </p>
        </section>
      </main>
    </div>
  );
}

export default PaymentProcessingPage;
