import { useState } from 'react';
import { Link } from 'react-router-dom';
import StatusBadge from '../components/common/StatusBadge';
import { ROUTES } from '../constants/routes';
import { useData } from '../context/DataContext';

function buildSteps(refund) {
  const stepLevel = refund.currentStep || 3;
  return [
    {
      title: 'Cancellation Confirmed',
      desc: `Ticket ${refund.bookingId} cancelled & seats released.`,
      time: refund.initiatedDate,
      state: stepLevel >= 1 ? 'done' : 'pending',
    },
    {
      title: 'Refund Initiated by NBS & KBS Travels',
      desc: 'Refund instruction sent to payment gateway.',
      time: refund.initiatedDate,
      state: stepLevel >= 2 ? 'done' : 'pending',
    },
    {
      title: 'Bank / UPI Gateway Processing',
      desc: 'Awaiting settlement confirmation from issuing bank.',
      time: stepLevel >= 4 ? 'Completed' : 'In Progress',
      state: stepLevel >= 4 ? 'done' : stepLevel === 3 ? 'active' : 'pending',
    },
    {
      title: 'Credited to Original Payment Method',
      desc: 'Funds reflected in your bank or UPI-linked account.',
      time: refund.expectedDate,
      state: stepLevel >= 4 ? 'done' : 'pending',
    },
  ];
}

function RefundStatusPage() {
  const { refunds } = useData();
  const [selectedIndex, setSelectedIndex] = useState(0);

  const activeRefund = refunds[selectedIndex] || refunds[0];

  if (!activeRefund) {
    return (
      <div className="bg-surface rounded-xl border border-border-pink p-10 text-center flex flex-col items-center gap-3">
        <span className="material-symbols-outlined text-display-lg-mobile text-secondary-text">
          currency_rupee
        </span>
        <h1 className="font-headline text-headline-md text-dark-rose">
          No Refunds Found
        </h1>
        <p className="font-body text-body-md text-secondary-text">
          Any refunds from cancelled bookings will appear here with live progress.
        </p>
      </div>
    );
  }

  const timelineSteps = buildSteps(activeRefund);

  return (
    <div className="flex flex-col gap-6">
      {/* Header & Switcher */}
      <div className="bg-surface rounded-xl border border-border-pink shadow-sm p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-headline text-headline-lg-mobile sm:text-headline-lg text-dark-rose">
            Refund Status
          </h1>
          <p className="font-body text-body-md text-secondary-text mt-1">
            Track your cancellation refunds, settlement timelines, and payment method
            details.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {refunds.map(function (r, idx) {
            const isActive = idx === selectedIndex;
            return (
              <button
                key={r.id}
                type="button"
                onClick={function () {
                  setSelectedIndex(idx);
                }}
                className={
                  isActive
                    ? 'px-3.5 py-2 rounded-DEFAULT bg-sakura-btn text-on-sakura-btn font-label text-label-sm'
                    : 'px-3.5 py-2 rounded-DEFAULT bg-background-pink text-main-text border border-border-pink font-label text-label-sm'
                }
              >
                {r.id} ({r.status})
              </button>
            );
          })}
        </div>
      </div>

      {/* Refund Overview Card */}
      <article className="bg-surface rounded-xl border border-border-pink shadow-sm overflow-hidden">
        <div className="bg-dark-rose text-on-dark-rose px-6 py-5 flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="font-label text-label-sm text-soft-pink">
              Refund Reference
            </span>
            <p className="font-mono text-headline-md text-sakura-pink tabular-nums">
              {activeRefund.id}
            </p>
          </div>
          <StatusBadge status={activeRefund.status} />
        </div>

        <div className="p-6 flex flex-col gap-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pb-6 border-b border-border-pink">
            <div className="bg-background-pink rounded-lg border border-border-pink p-4">
              <span className="font-label text-label-sm text-secondary-text">
                Refund Amount
              </span>
              <p className="font-headline text-headline-md text-dark-rose tabular-nums mt-1">
                ₹{Number(activeRefund.refundAmount || 0).toLocaleString('en-IN')}
              </p>
            </div>
            <div className="bg-background-pink rounded-lg border border-border-pink p-4">
              <span className="font-label text-label-sm text-secondary-text">
                Booking Reference
              </span>
              <p className="font-mono text-title-md text-main-text mt-1">
                {activeRefund.bookingId}
              </p>
              <p className="font-body text-body-md text-secondary-text">
                {activeRefund.route}
              </p>
            </div>
            <div className="bg-background-pink rounded-lg border border-border-pink p-4">
              <span className="font-label text-label-sm text-secondary-text">
                Payment Method
              </span>
              <p className="font-title text-title-md text-main-text mt-1">
                {activeRefund.paymentMethod}
              </p>
              <p className="font-body text-body-md text-secondary-text">
                Est. Credit: {activeRefund.expectedDate}
              </p>
            </div>
          </div>

          <div className="flex flex-col gap-4">
            <h2 className="font-title text-title-md text-dark-rose">
              Refund Progress Timeline
            </h2>
            <ol className="flex flex-col gap-4">
              {timelineSteps.map(function (step) {
                const iconBg =
                  step.state === 'done'
                    ? 'bg-success-soft text-on-success-soft'
                    : step.state === 'active'
                    ? 'bg-warning-soft text-on-warning-soft'
                    : 'bg-soft-pink text-secondary-text';
                const iconName =
                  step.state === 'done'
                    ? 'check'
                    : step.state === 'active'
                    ? 'sync'
                    : 'schedule';

                return (
                  <li
                    key={step.title}
                    className="flex items-start gap-4 p-3.5 rounded-lg border border-border-pink bg-background-pink"
                  >
                    <span
                      className={`w-8 h-8 rounded-full ${iconBg} flex items-center justify-center shrink-0 mt-0.5`}
                    >
                      <span className="material-symbols-outlined text-title-md">
                        {iconName}
                      </span>
                    </span>
                    <div className="flex-1 flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <p className="font-label text-label-lg text-main-text">
                          {step.title}
                        </p>
                        <p className="font-body text-body-md text-secondary-text">
                          {step.desc}
                        </p>
                      </div>
                      <span className="font-mono text-mono-md text-dark-rose">
                        {step.time}
                      </span>
                    </div>
                  </li>
                );
              })}
            </ol>
          </div>

          <footer className="pt-4 border-t border-border-pink flex flex-wrap items-center justify-between gap-3">
            <p className="font-body text-body-md text-secondary-text">
              Need help with a delayed refund? Contact our 24/7 support desk with your
              Refund Reference.
            </p>
            <Link
              to={ROUTES.HELP_SUPPORT}
              className="px-4 py-2 rounded-DEFAULT border border-border-pink bg-surface text-dark-rose font-label text-label-lg hover:bg-background-pink"
            >
              Get Refund Help
            </Link>
          </footer>
        </div>
      </article>
    </div>
  );
}

export default RefundStatusPage;
