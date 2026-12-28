import { useState } from 'react';

function ContactPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [topic, setTopic] = useState('booking');
  const [bookingRef, setBookingRef] = useState('');
  const [message, setMessage] = useState('');

  const [errors, setErrors] = useState({});
  const [submitted, setSubmitted] = useState(false);

  function handleSubmit(event) {
    event.preventDefault();

    const nextErrors = {
      name: !name.trim(),
      email: !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()),
      message: !message.trim(),
    };
    setErrors(nextErrors);

    if (Object.values(nextErrors).some(Boolean)) {
      setSubmitted(false);
      return;
    }

    setSubmitted(true);
    setName('');
    setEmail('');
    setTopic('booking');
    setBookingRef('');
    setMessage('');
  }

  return (
    <div className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-12 flex flex-col gap-10">
      <header className="max-w-2xl flex flex-col gap-2">
        <h1 className="font-headline text-headline-lg-mobile sm:text-headline-lg text-dark-rose">
          Contact NBS & KBS Travels
        </h1>
        <p className="font-body text-body-lg text-secondary-text text-pretty">
          Have a question about an upcoming booking, group charter, or refund? Reach
          out to our Bengaluru support team.
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Contact Form */}
        <section className="lg:col-span-7 bg-surface rounded-lg border border-border-pink shadow-sm p-6 sm:p-8 flex flex-col gap-6">
          <h2 className="font-headline text-headline-md text-dark-rose">
            Send Us a Message
          </h2>

          <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-lg text-main-text">
                  Full Name
                </span>
                <input
                  type="text"
                  value={name}
                  onChange={function (e) {
                    setName(e.target.value);
                  }}
                  placeholder="Aarav Sharma"
                  required
                  className="w-full px-3.5 py-2.5 rounded-DEFAULT bg-surface border border-border-pink text-body-md text-main-text focus:border-dark-rose focus:ring-2 focus:ring-dark-rose/20"
                />
                {errors.name && (
                  <span role="alert" className="font-label text-label-sm text-error-red">
                    Please enter your name.
                  </span>
                )}
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-lg text-main-text">
                  Email Address
                </span>
                <input
                  type="email"
                  value={email}
                  onChange={function (e) {
                    setEmail(e.target.value);
                  }}
                  placeholder="you@example.in"
                  required
                  className="w-full px-3.5 py-2.5 rounded-DEFAULT bg-surface border border-border-pink text-body-md text-main-text focus:border-dark-rose focus:ring-2 focus:ring-dark-rose/20"
                />
                {errors.email && (
                  <span role="alert" className="font-label text-label-sm text-error-red">
                    Please enter a valid email address.
                  </span>
                )}
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-lg text-main-text">Topic</span>
                <select
                  value={topic}
                  onChange={function (e) {
                    setTopic(e.target.value);
                  }}
                  className="w-full px-3.5 py-2.5 rounded-DEFAULT bg-surface border border-border-pink text-body-md text-main-text focus:border-dark-rose focus:ring-2 focus:ring-dark-rose/20"
                >
                  <option value="booking">Booking &amp; Ticket Help</option>
                  <option value="refund">Refund &amp; Cancellation</option>
                  <option value="feedback">Coach &amp; Crew Feedback</option>
                  <option value="partner">Fleet Partnership</option>
                </select>
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-lg text-main-text">
                  Booking Reference (Optional)
                </span>
                <input
                  type="text"
                  value={bookingRef}
                  onChange={function (e) {
                    setBookingRef(e.target.value);
                  }}
                  placeholder="SKR-884920"
                  className="w-full px-3.5 py-2.5 rounded-DEFAULT bg-surface border border-border-pink font-mono text-mono-md text-main-text focus:border-dark-rose focus:ring-2 focus:ring-dark-rose/20"
                />
              </label>
            </div>

            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-lg text-main-text">Message</span>
              <textarea
                rows={4}
                value={message}
                onChange={function (e) {
                  setMessage(e.target.value);
                }}
                placeholder="Tell us how we can help..."
                required
                className="w-full px-3.5 py-2.5 rounded-DEFAULT bg-surface border border-border-pink text-body-md text-main-text focus:border-dark-rose focus:ring-2 focus:ring-dark-rose/20"
              />
              {errors.message && (
                <span role="alert" className="font-label text-label-sm text-error-red">
                  Please enter a brief message.
                </span>
              )}
            </label>

            {submitted && (
              <div
                role="status"
                className="flex items-center gap-2.5 px-4 py-3 rounded-DEFAULT bg-success-soft text-on-success-soft border border-success-green/30"
              >
                <span className="material-symbols-outlined shrink-0">
                  check_circle
                </span>
                <span className="font-label text-label-lg">
                  Message received! Our support desk will reply within 2 hours.
                </span>
              </div>
            )}

            <button
              type="submit"
              className="w-full sm:w-fit inline-flex items-center justify-center gap-2 px-6 py-3 rounded-DEFAULT bg-sakura-btn text-on-sakura-btn font-label text-label-lg shadow-sm hover:bg-deep-sakura hover:text-on-deep-sakura transition-colors"
            >
              <span className="material-symbols-outlined text-title-md">send</span>
              <span>Send Message</span>
            </button>
          </form>
        </section>

        {/* Support Channels */}
        <aside className="lg:col-span-5 flex flex-col gap-4">
          <div className="bg-surface rounded-lg border border-border-pink shadow-sm p-6 flex items-start gap-4">
            <span className="w-10 h-10 rounded-md bg-soft-pink text-on-soft-pink flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined">call</span>
            </span>
            <div className="flex flex-col gap-1">
              <h3 className="font-title text-title-md text-dark-rose">
                24/7 Passenger Helpline
              </h3>
              <p className="font-body text-body-md text-secondary-text">
                For urgent boarding assistance or bus tracking.
              </p>
              <p className="font-mono text-mono-md text-dark-rose tabular-nums">
                +91 80 4123 7890
              </p>
            </div>
          </div>

          <div className="bg-surface rounded-lg border border-border-pink shadow-sm p-6 flex items-start gap-4">
            <span className="w-10 h-10 rounded-md bg-soft-pink text-on-soft-pink flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined">mail</span>
            </span>
            <div className="flex flex-col gap-1">
              <h3 className="font-title text-title-md text-dark-rose">
                Email Support
              </h3>
              <p className="font-body text-body-md text-secondary-text">
                For invoices, corporate bookings, and feedback.
              </p>
              <p className="font-mono text-mono-md text-dark-rose">
                support@sakuratravels.in
              </p>
            </div>
          </div>

          <div className="bg-surface rounded-lg border border-border-pink shadow-sm p-6 flex items-start gap-4">
            <span className="w-10 h-10 rounded-md bg-soft-pink text-on-soft-pink flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined">location_on</span>
            </span>
            <div className="flex flex-col gap-1">
              <h3 className="font-title text-title-md text-dark-rose">
                Headquarters
              </h3>
              <p className="font-body text-body-md text-secondary-text">
                NBS & KBS Travels Pvt. Ltd., 4th Floor, 100ft Road, Indiranagar,
                Bengaluru 560038
              </p>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}

export default ContactPage;
