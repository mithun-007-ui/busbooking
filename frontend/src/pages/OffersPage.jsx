import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ROUTES } from '../constants/routes';
import { useBooking } from '../context/BookingContext';
import { getStoredOffers } from '../data/offersData';

function OffersPage() {
  const { bookingDraft, setSelectedCouponCode } = useBooking();
  const navigate = useNavigate();

  const [noticeMessage, setNoticeMessage] = useState('');

  const hasBookingInProgress =
    Boolean(bookingDraft.selectedBusId) &&
    Array.isArray(bookingDraft.selectedSeats) &&
    bookingDraft.selectedSeats.length > 0;

  function handleApplyNow(offer) {
    // Save chosen coupon code in BookingContext
    setSelectedCouponCode(offer.code);

    if (hasBookingInProgress) {
      navigate(ROUTES.BOOKING_SUMMARY);
      return;
    }

    setNoticeMessage(
      `Coupon ${offer.code} saved! Please select a bus and seats first to apply this discount.`
    );
  }

  return (
    <div className="flex-1 bg-[#FBF5EF] text-[#222222] font-body">
      <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col gap-6">
        {/* Header Banner */}
        <section className="bg-white rounded-[12px] border border-[#E5E2DE] shadow-sm p-6 sm:p-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="inline-block px-3 py-1 rounded-full bg-[#FFF3F0] text-[#E65313] font-label text-label-sm font-semibold mb-2">
              Demo Offers &amp; Promo Codes
            </span>
            <h1 className="font-headline text-headline-lg-mobile sm:text-headline-lg text-[#222222]">
              NBS & KBS Travels Offers &amp; Discounts
            </h1>
            <p className="font-body text-body-md text-[#68717E] mt-1">
              Apply a demo coupon code during Booking Review to save on your bus
              ticket.
            </p>
          </div>
          <Link
            to={ROUTES.SEARCH}
            className="px-5 py-2.5 rounded-[10px] bg-[#E65313] text-white font-label text-label-lg hover:bg-[#D94A0D] transition-colors"
          >
            Search Buses
          </Link>
        </section>

        {/* Helpful Prompt if no booking is in progress */}
        {noticeMessage && (
          <div
            role="status"
            className="bg-white rounded-[12px] border border-[#E65313]/40 p-4 flex flex-wrap items-center justify-between gap-3"
          >
            <div className="flex items-center gap-2.5 text-body-md text-[#222222]">
              <span className="material-symbols-outlined text-[#E65313]">
                local_offer
              </span>
              <span>{noticeMessage}</span>
            </div>
            <Link
              to={ROUTES.SEARCH}
              className="px-4 py-2 rounded-[10px] bg-[#E65313] text-white font-label text-label-sm hover:bg-[#D94A0D] transition-colors"
            >
              Select a Bus
            </Link>
          </div>
        )}

        {/* Offer Cards Grid */}
        <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {getStoredOffers()
            .filter(function (o) {
              return !o.status || o.status === 'Active';
            })
            .map(function (offer) {
            return (
              <article
                key={offer.id}
                className="bg-white rounded-[12px] border border-[#E5E2DE] shadow-sm p-6 flex flex-col justify-between gap-5 hover:shadow-md transition-all duration-200"
              >
                <div className="flex flex-col gap-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-3 py-1 rounded-full bg-[#FFF3F0] text-[#E65313] font-label text-label-sm font-bold">
                      {offer.discountLabel}
                    </span>
                    <span className="font-label text-label-sm text-[#68717E] tabular-nums">
                      Valid till {offer.validUntil}
                    </span>
                  </div>

                  <h2 className="font-headline text-headline-md text-[#222222]">
                    {offer.title}
                  </h2>

                  <p className="font-body text-body-md text-[#68717E]">
                    {offer.description}
                  </p>

                  {/* Highlighted Coupon Code Box */}
                  <div className="px-3.5 py-2.5 rounded-[10px] bg-[#FBF5EF] border border-dashed border-[#E65313]/50 flex items-center justify-between gap-2">
                    <span className="font-label text-label-sm text-[#68717E]">
                      Coupon Code
                    </span>
                    <span className="font-mono text-title-md font-bold text-[#E65313] tracking-wider">
                      {offer.code}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-[13px] text-[#68717E]">
                    <div>
                      <span>Min Booking: </span>
                      <strong className="text-[#222222] tabular-nums">
                        ₹{offer.minAmount.toLocaleString('en-IN')}
                      </strong>
                    </div>
                    <div className="text-right">
                      <span>Max Discount: </span>
                      <strong className="text-[#222222] tabular-nums">
                        ₹{offer.maxDiscount.toLocaleString('en-IN')}
                      </strong>
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={function () {
                    handleApplyNow(offer);
                  }}
                  className="w-full py-2.5 rounded-[10px] bg-[#E65313] text-white font-label text-label-lg hover:bg-[#D94A0D] transition-all duration-200"
                >
                  Apply Now
                </button>
              </article>
            );
          })}
        </section>
      </div>
    </div>
  );
}

export default OffersPage;
