import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ROUTES } from '../constants/routes';
import { useBooking } from '../context/BookingContext';
import { useData } from '../context/DataContext';

function PaymentPage() {
  const { buses } = useData();
  const { bookingDraft, setPaymentIntent } = useBooking();
  const navigate = useNavigate();

  const bus =
    bookingDraft.selectedBus ||
    buses.find(function (b) {
      return b.id === bookingDraft.selectedBusId;
    }) ||
    buses.find(function (b) {
      return b.id === 'bus-202';
    }) ||
    buses[0];

  const passengers =
    bookingDraft.passengers && bookingDraft.passengers.length > 0
      ? bookingDraft.passengers
      : [{ seatNumber: 'L2', fullName: 'Aarav Sharma', age: '28', gender: 'Male' }];

  const unitPrice = (bus && bus.price) || 1250;
  const baseFare = passengers.length * unitPrice;
  const tax = Math.round(baseFare * 0.05);
  const totalPayable = baseFare + tax;

  const [method, setMethod] = useState('upi');
  const [simulateFailure, setSimulateFailure] = useState(false);

  const [upiId, setUpiId] = useState('aarav.sharma@okaxis');
  const [cardNumber, setCardNumber] = useState('4532 8810 4412 8891');
  const [cardHolder, setCardHolder] = useState('Aarav Sharma');
  const [cardExpiry, setCardExpiry] = useState('08/29');
  const [cardCvv, setCardCvv] = useState('412');
  const [bankName, setBankName] = useState('HDFC Bank');

  const [validationError, setValidationError] = useState('');

  function handlePayNow() {
    if (method === 'upi') {
      if (!/^[\w.-]+@[\w.-]+$/.test(upiId.trim())) {
        setValidationError('Please enter a valid UPI ID (e.g., name@okaxis).');
        return;
      }
    } else if (method === 'debit' || method === 'credit') {
      const cleanNum = cardNumber.replace(/\s+/g, '');
      if (
        cleanNum.length < 12 ||
        !/^\d{2}\/\d{2}$/.test(cardExpiry.trim()) ||
        cardCvv.trim().length < 3
      ) {
        setValidationError(
          'Please enter valid card number, MM/YY expiry, and CVV.'
        );
        return;
      }
    }

    setValidationError('');

    const methodLabel =
      method === 'upi'
        ? `UPI — ${upiId.trim()}`
        : method === 'netbanking'
        ? `Net Banking — ${bankName}`
        : `${method === 'debit' ? 'Debit' : 'Credit'} Card •••• ${cardNumber
            .replace(/\s+/g, '')
            .slice(-4)}`;

    setPaymentIntent({
      method: method.toUpperCase(),
      methodLabel,
      totalPaid: totalPayable,
      baseFare,
      serviceFee: tax,
      simulateFailure,
      pnr: `SKR-${Math.floor(100000 + Math.random() * 900000)}`,
      txnId: `TXN${Math.floor(10000000 + Math.random() * 90000000)}`,
      bus,
      passengers,
      journeyDate: bookingDraft.journeyDate,
      boardingPoint: bookingDraft.boardingPoint,
      droppingPoint: bookingDraft.droppingPoint,
      contactInfo: bookingDraft.contactInfo,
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
              to={ROUTES.PASSENGER_DETAILS}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-DEFAULT bg-light-pink hover:bg-soft-pink font-label text-label-lg text-main-text"
            >
              <span className="material-symbols-outlined text-title-md">
                arrow_back
              </span>
              <span>Back</span>
            </Link>
            <h1 className="font-title text-title-md text-main-text hidden sm:block">
              Complete Payment
            </h1>
          </div>

          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-success-soft text-on-success-soft font-label text-label-sm">
            <span className="material-symbols-outlined text-label-lg">lock</span>
            <span>256-Bit Encrypted Checkout</span>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Payment Methods */}
        <section className="lg:col-span-7 bg-surface rounded-xl border border-border-pink shadow-sm p-6 flex flex-col gap-6">
          <header className="pb-3 border-b border-border-pink flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-headline text-headline-md text-dark-rose">
                Select Payment Method
              </h2>
              <p className="font-body text-body-md text-secondary-text">
                Simulated frontend checkout — no real payment is processed.
              </p>
            </div>
            <button
              type="button"
              onClick={function () {
                setSimulateFailure(function (prev) {
                  return !prev;
                });
              }}
              className="px-3 py-1 rounded-DEFAULT bg-background-pink border border-border-pink font-label text-label-sm text-secondary-text hover:text-error-red"
            >
              Simulate Failure: {simulateFailure ? 'ON' : 'OFF'}
            </button>
          </header>

          {/* Method Tabs */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {[
              { id: 'upi', label: 'UPI' },
              { id: 'debit', label: 'Debit Card' },
              { id: 'credit', label: 'Credit Card' },
              { id: 'netbanking', label: 'Net Banking' },
            ].map(function (tab) {
              const isActive = method === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={function () {
                    setMethod(tab.id);
                    setValidationError('');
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

          {/* UPI Panel */}
          {method === 'upi' && (
            <div className="flex flex-col gap-4">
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
              <p className="font-body text-body-md text-secondary-text">
                Supports Google Pay, PhonePe, Paytm, and BHIM UPI.
              </p>
            </div>
          )}

          {/* Card Panel */}
          {(method === 'debit' || method === 'credit') && (
            <div className="flex flex-col gap-4">
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-lg text-main-text">
                  Card Number
                </span>
                <input
                  type="text"
                  value={cardNumber}
                  onChange={function (e) {
                    setCardNumber(e.target.value);
                  }}
                  placeholder="16-digit card number"
                  className="px-3.5 py-2.5 rounded-DEFAULT border border-border-pink text-body-md font-mono focus:border-dark-rose"
                />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-lg text-main-text">
                  Name on Card
                </span>
                <input
                  type="text"
                  value={cardHolder}
                  onChange={function (e) {
                    setCardHolder(e.target.value);
                  }}
                  placeholder="Cardholder full name"
                  className="px-3.5 py-2.5 rounded-DEFAULT border border-border-pink text-body-md focus:border-dark-rose"
                />
              </label>
              <div className="grid grid-cols-2 gap-4">
                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-label-lg text-main-text">
                    Expiry (MM/YY)
                  </span>
                  <input
                    type="text"
                    value={cardExpiry}
                    onChange={function (e) {
                      setCardExpiry(e.target.value);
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

          {/* Net Banking Panel */}
          {method === 'netbanking' && (
            <div className="flex flex-col gap-4">
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-lg text-main-text">
                  Choose Bank
                </span>
                <select
                  value={bankName}
                  onChange={function (e) {
                    setBankName(e.target.value);
                  }}
                  className="px-3.5 py-2.5 rounded-DEFAULT border border-border-pink bg-surface text-body-md focus:border-dark-rose"
                >
                  <option value="HDFC Bank">HDFC Bank</option>
                  <option value="ICICI Bank">ICICI Bank</option>
                  <option value="State Bank of India">State Bank of India</option>
                  <option value="Axis Bank">Axis Bank</option>
                  <option value="Kotak Mahindra Bank">Kotak Mahindra Bank</option>
                </select>
              </label>
            </div>
          )}

          {validationError && (
            <div
              role="alert"
              className="flex items-center gap-2.5 px-4 py-3 rounded-DEFAULT bg-error-soft text-on-error-soft border border-error-red/30"
            >
              <span className="material-symbols-outlined text-error-red">error</span>
              <span className="font-label text-label-lg">{validationError}</span>
            </div>
          )}

          <button
            type="button"
            onClick={handlePayNow}
            className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-DEFAULT bg-sakura-btn text-on-sakura-btn font-label text-label-lg shadow-sm hover:bg-deep-sakura hover:text-on-deep-sakura transition-colors duration-state-change"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              verified_user
            </span>
            <span>Pay ₹{totalPayable.toLocaleString('en-IN')}</span>
          </button>

          {/* Status Preview Links */}
          <div className="pt-4 border-t border-border-pink flex flex-wrap items-center justify-between gap-2">
            <span className="font-label text-label-sm text-secondary-text">
              Preview status screens:
            </span>
            <div className="flex flex-wrap items-center gap-3 font-label text-label-sm">
              <Link to={ROUTES.PAYMENT_PROCESSING} className="text-dark-rose hover:underline">
                Processing
              </Link>
              <Link to={ROUTES.PAYMENT_SUCCESS} className="text-dark-rose hover:underline">
                Success
              </Link>
              <Link to={ROUTES.PAYMENT_FAILED} className="text-error-red hover:underline">
                Failed
              </Link>
              <Link to={ROUTES.RETRY_PAYMENT} className="text-dark-rose hover:underline">
                Retry
              </Link>
            </div>
          </div>
        </section>

        {/* Right: Complete Booking Summary */}
        <aside className="lg:col-span-5 sticky top-24">
          <article className="bg-surface rounded-lg border border-border-pink shadow-sm p-6 flex flex-col gap-4">
            <header className="pb-3 border-b border-border-pink flex items-start justify-between gap-2">
              <div>
                <h2 className="font-headline text-headline-md text-dark-rose">
                  Booking Summary
                </h2>
                <p className="font-label text-label-lg text-main-text mt-0.5">
                  {bus ? `${bus.operatorName} • ${bus.busNumber}` : 'Sakura Express Volvo'}
                </p>
                <p className="font-body text-body-md text-secondary-text">
                  {(bus && bus.busType) || 'AC Sleeper (2+1)'}
                </p>
              </div>
              <Link
                to={ROUTES.PASSENGER_DETAILS}
                className="font-label text-label-sm text-dark-rose hover:underline shrink-0"
              >
                Edit Details
              </Link>
            </header>

            <div className="flex flex-col gap-2.5 text-body-md">
              <div className="flex justify-between gap-2">
                <span className="text-secondary-text">Route</span>
                <span className="font-label text-label-lg text-main-text text-right">
                  {bus ? `${bus.from} → ${bus.to}` : 'Mumbai → Pune'}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-secondary-text">Journey Date</span>
                <span className="tabular-nums text-main-text">
                  {bookingDraft.journeyDate}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-secondary-text">Dep / Arr</span>
                <span className="tabular-nums text-main-text">
                  {bus ? `${bus.departureTime} → ${bus.arrivalTime}` : '22:15 → 01:55'}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-secondary-text">Passengers</span>
                <span className="font-body text-body-md text-main-text text-right">
                  {passengers
                    .map(function (p) {
                      return `${p.fullName} (${p.seatNumber})`;
                    })
                    .join(', ')}
                </span>
              </div>
              <hr className="border-border-pink my-1" />
              <div className="flex justify-between">
                <span className="text-secondary-text">Ticket Price</span>
                <span className="tabular-nums">
                  ₹{baseFare.toLocaleString('en-IN')}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-secondary-text">
                  Taxes &amp; Service Charges (5%)
                </span>
                <span className="tabular-nums">₹{tax.toLocaleString('en-IN')}</span>
              </div>
              <hr className="border-border-pink my-1" />
              <div className="flex justify-between items-center">
                <span className="font-title text-title-md text-dark-rose">
                  Total Payable
                </span>
                <span className="font-headline text-headline-md text-dark-rose tabular-nums">
                  ₹{totalPayable.toLocaleString('en-IN')}
                </span>
              </div>
            </div>
          </article>
        </aside>
      </main>
    </div>
  );
}

export default PaymentPage;
