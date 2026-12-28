import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ROUTES } from '../constants/routes';
import { useBooking } from '../context/BookingContext';

function RetryPaymentPage() {
  const { bookingDraft, setPaymentIntent } = useBooking();
  const navigate = useNavigate();

  const prevIntent = bookingDraft.paymentIntent || {
    totalPaid: 1313,
    txnId: 'TXN48291034',
    pnr: 'SKR-849210',
    bus: {
      operatorName: 'Sakura Express Volvo',
      busNumber: 'SKR-402',
      from: 'Mumbai',
      to: 'Pune',
      departureTime: '21:30',
      arrivalTime: '05:45',
    },
    passengers: [{ fullName: 'Aarav Sharma', seatNumber: 'L2' }],
    journeyDate: '2026-12-19',
  };

  const [method, setMethod] = useState('upi');
  const [upiId, setUpiId] = useState('aarav.sharma@okaxis');
  const [cardNum, setCardNum] = useState('4532 8810 4412 8891');
  const [cardExp, setCardExp] = useState('08/29');
  const [cardCvv, setCardCvv] = useState('412');
  const [bank, setBank] = useState('HDFC Bank');
  const [errorMsg, setErrorMsg] = useState('');

  const total = Number(prevIntent.totalPaid || 1313);
  const bus = prevIntent.bus;
  const paxList = prevIntent.passengers || [];

  function handleRetrySubmit() {
    if (method === 'upi') {
      if (!/^[\w.-]+@[\w.-]+$/.test(upiId.trim())) {
        setErrorMsg('Please enter a valid UPI ID (e.g., name@okaxis).');
        return;
      }
    } else if (method === 'card') {
      const cleanNum = cardNum.replace(/\s+/g, '');
      if (
        cleanNum.length < 12 ||
        !/^\d{2}\/\d{2}$/.test(cardExp.trim()) ||
        cardCvv.trim().length < 3
      ) {
        setErrorMsg('Please enter valid card number, MM/YY expiry, and CVV.');
        return;
      }
    }

    setErrorMsg('');
    setPaymentIntent({
      ...prevIntent,
      method: method.toUpperCase(),
      methodLabel:
        method === 'upi'
          ? `UPI — ${upiId.trim()}`
          : method === 'netbanking'
          ? `Net Banking — ${bank}`
          : `Card •••• ${cardNum.replace(/\s+/g, '').slice(-4)}`,
      simulateFailure: false,
      txnId: `TXN${Math.floor(10000000 + Math.random() * 90000000)}`,
    });
    navigate(ROUTES.PAYMENT_PROCESSING);
  }

  return (
    <div className="min-h-screen flex flex-col bg-background-pink text-main-text font-body">
      {/* Task Flow Header */}
      <header className="sticky top-0 z-40 bg-surface text-main-text border-b border-border-pink shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <Link
              to={ROUTES.PAYMENT_FAILED}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-DEFAULT bg-light-pink hover:bg-soft-pink font-label text-label-lg text-main-text"
            >
              <span className="material-symbols-outlined text-title-md">
                arrow_back
              </span>
              <span>Back</span>
            </Link>
            <h1 className="font-title text-title-md text-main-text hidden sm:block">
              Retry Payment
            </h1>
          </div>

          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-warning-soft text-on-warning-soft font-label text-label-sm">
            <span className="material-symbols-outlined text-label-lg">schedule</span>
            <span>Seats Held for 08:45</span>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Quick Retry Form */}
        <section className="lg:col-span-7 bg-surface rounded-xl border border-border-pink shadow-sm p-6 flex flex-col gap-5">
          <div className="rounded-lg bg-warning-soft border border-warning-orange/30 p-3.5 flex items-start gap-2.5 text-on-warning-soft">
            <span className="material-symbols-outlined text-title-md shrink-0">
              info
            </span>
            <p className="font-body text-body-md">
              Your previous attempt (<span className="font-mono">{prevIntent.txnId}</span>)
              was declined. Your selected seats are still reserved—retry with the same
              or another method below.
            </p>
          </div>

          <h2 className="font-headline text-headline-md text-dark-rose">
            Choose Method to Retry
          </h2>

          <div className="grid grid-cols-3 gap-2.5">
            {[
              { id: 'upi', label: 'UPI' },
              { id: 'card', label: 'Card' },
              { id: 'netbanking', label: 'Net Banking' },
            ].map(function (tab) {
              const isActive = method === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={function () {
                    setMethod(tab.id);
                    setErrorMsg('');
                  }}
                  className={
                    isActive
                      ? 'px-3 py-2.5 rounded-DEFAULT bg-sakura-btn text-on-sakura-btn font-label text-label-lg'
                      : 'px-3 py-2.5 rounded-DEFAULT bg-background-pink text-main-text border border-border-pink font-label text-label-lg'
                  }
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {method === 'upi' && (
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-lg text-main-text">
                UPI ID / VPA
              </span>
              <input
                type="text"
                value={upiId}
                onChange={function (e) {
                  setUpiId(e.target.value);
                }}
                placeholder="yourname@upi"
                className="px-3.5 py-2.5 rounded-DEFAULT border border-border-pink text-body-md focus:border-dark-rose focus:ring-2 focus:ring-dark-rose/20"
              />
            </label>
          )}

          {method === 'card' && (
            <div className="flex flex-col gap-3">
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-lg text-main-text">
                  Card Number
                </span>
                <input
                  type="text"
                  value={cardNum}
                  onChange={function (e) {
                    setCardNum(e.target.value);
                  }}
                  placeholder="16-digit card number"
                  className="px-3.5 py-2.5 rounded-DEFAULT border border-border-pink text-body-md font-mono focus:border-dark-rose"
                />
              </label>
              <div className="grid grid-cols-2 gap-3">
                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-label-lg text-main-text">
                    Expiry (MM/YY)
                  </span>
                  <input
                    type="text"
                    value={cardExp}
                    onChange={function (e) {
                      setCardExp(e.target.value);
                    }}
                    placeholder="MM/YY"
                    className="px-3.5 py-2.5 rounded-DEFAULT border border-border-pink text-body-md tabular-nums focus:border-dark-rose"
                  />
                </label>
                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-label-lg text-main-text">
                    CVV
                  </span>
                  <input
                    type="password"
                    value={cardCvv}
                    onChange={function (e) {
                      setCardCvv(e.target.value);
                    }}
                    placeholder="•••"
                    className="px-3.5 py-2.5 rounded-DEFAULT border border-border-pink text-body-md tabular-nums focus:border-dark-rose"
                  />
                </label>
              </div>
            </div>
          )}

          {method === 'netbanking' && (
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-lg text-main-text">
                Select Bank
              </span>
              <select
                value={bank}
                onChange={function (e) {
                  setBank(e.target.value);
                }}
                className="px-3.5 py-2.5 rounded-DEFAULT border border-border-pink bg-surface text-body-md focus:border-dark-rose"
              >
                <option value="HDFC Bank">HDFC Bank</option>
                <option value="ICICI Bank">ICICI Bank</option>
                <option value="State Bank of India">State Bank of India</option>
                <option value="Axis Bank">Axis Bank</option>
              </select>
            </label>
          )}

          {errorMsg && (
            <div className="rounded-lg bg-error-soft border border-error-red/30 px-4 py-3 text-on-error-soft text-body-md flex items-center gap-2">
              <span className="material-symbols-outlined text-title-md">error</span>
              <span>{errorMsg}</span>
            </div>
          )}

          <button
            type="button"
            onClick={handleRetrySubmit}
            className="w-full py-3.5 px-6 rounded-DEFAULT bg-sakura-btn text-on-sakura-btn font-label text-label-lg shadow-sm hover:bg-deep-sakura hover:text-on-deep-sakura transition-colors flex items-center justify-center gap-2"
          >
            <span className="material-symbols-outlined text-title-md">refresh</span>
            <span>Retry Payment Now • ₹{total.toLocaleString('en-IN')}</span>
          </button>
        </section>

        {/* Right: Saved Booking Summary */}
        <aside className="lg:col-span-5 bg-surface rounded-xl border border-border-pink shadow-sm overflow-hidden">
          <div className="bg-light-pink text-main-text px-6 py-4 flex items-center justify-between border-b border-border-pink">
            <h2 className="font-title text-title-md">Saved Booking Summary</h2>
            <Link
              to={ROUTES.PASSENGER_DETAILS}
              className="font-label text-label-sm text-deep-sakura-pink underline hover:opacity-80"
            >
              Edit Details
            </Link>
          </div>
          <div className="p-6 flex flex-col gap-3">
            <div>
              <p className="font-title text-title-md text-dark-rose">
                {bus ? `${bus.operatorName} • ${bus.busNumber}` : 'Sakura Express Volvo'}
              </p>
              <p className="font-body text-body-md text-secondary-text">
                {bus ? `${bus.from} → ${bus.to}` : 'Mumbai → Pune'}
              </p>
              <p className="font-body text-body-md text-secondary-text tabular-nums">
                {prevIntent.journeyDate || '2026-12-19'} •{' '}
                {bus ? `${bus.departureTime} → ${bus.arrivalTime}` : '21:30 → 05:45'}
              </p>
            </div>
            <div className="pt-3 border-t border-border-pink">
              <span className="font-label text-label-sm text-secondary-text">
                Passengers
              </span>
              <p className="font-body text-body-md text-main-text mt-0.5">
                {paxList
                  .map(function (p) {
                    return `${p.fullName} (${p.seatNumber})`;
                  })
                  .join(', ') || 'Aarav Sharma (L2)'}
              </p>
            </div>
            <div className="pt-3 border-t border-border-pink flex items-center justify-between">
              <span className="font-title text-title-md text-dark-rose">
                Total Payable
              </span>
              <span className="font-headline text-headline-md text-dark-rose tabular-nums">
                ₹{total.toLocaleString('en-IN')}
              </span>
            </div>
          </div>
        </aside>
      </main>
    </div>
  );
}

export default RetryPaymentPage;
