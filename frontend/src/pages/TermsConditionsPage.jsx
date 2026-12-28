function TermsConditionsPage() {
  return (
    <div className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-12 flex flex-col gap-8">
      <header className="flex flex-col gap-2">
        <span className="font-label text-label-sm text-secondary-text">
          Last Updated: December 2026
        </span>
        <h1 className="font-headline text-headline-lg-mobile sm:text-headline-lg text-dark-rose">
          Terms &amp; Conditions
        </h1>
        <p className="font-body text-body-lg text-secondary-text">
          Please review the terms governing intercity bus ticket bookings made through
          NBS & KBS Travels.
        </p>
      </header>

      <article className="bg-surface rounded-lg border border-border-pink shadow-sm p-6 sm:p-8 flex flex-col gap-6">
        <section className="flex flex-col gap-2">
          <h2 className="font-title text-title-md text-dark-rose">
            1. Ticket Issuance &amp; Boarding
          </h2>
          <p className="font-body text-body-md text-secondary-text text-pretty">
            NBS & KBS Travels acts as an authorized ticketing platform for verified
            intercity bus operators. Passengers must carry a digital M-Ticket and a
            valid government-issued photo ID during travel.
          </p>
        </section>

        <section className="flex flex-col gap-2">
          <h2 className="font-title text-title-md text-dark-rose">
            2. Cancellations &amp; Refunds
          </h2>
          <p className="font-body text-body-md text-secondary-text text-pretty">
            Refund amounts depend on the time remaining before scheduled departure: 90%
            for 24+ hours, 70% for 6–24 hours, and 50% for 2–6 hours. Cancellations
            within 2 hours of departure are non-refundable.
          </p>
        </section>

        <section className="flex flex-col gap-2">
          <h2 className="font-title text-title-md text-dark-rose">
            3. Luggage &amp; Conduct
          </h2>
          <p className="font-body text-body-md text-secondary-text text-pretty">
            Each ticket includes up to 15 kg of checked baggage. Hazardous, flammable, or
            illegal items are strictly prohibited on all coaches.
          </p>
        </section>

        <section className="flex flex-col gap-2">
          <h2 className="font-title text-title-md text-dark-rose">
            4. Schedule Adjustments
          </h2>
          <p className="font-body text-body-md text-secondary-text text-pretty">
            Operators may adjust departure bays or coach assignments due to traffic or
            mechanical safety checks. In the event of an operator-initiated
            cancellation, passengers receive a 100% full refund.
          </p>
        </section>
      </article>
    </div>
  );
}

export default TermsConditionsPage;
