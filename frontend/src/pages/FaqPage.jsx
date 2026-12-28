import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ROUTES } from '../constants/routes';

const STITCH_FAQS = [
  {
    id: 'faq-1',
    category: 'booking',
    question: 'Do I need a printed ticket to board my bus?',
    answer:
      'No printed ticket is required. Show your digital M-Ticket from My Bookings along with a valid government photo ID (Aadhaar, PAN, Passport, or Driving Licence) at boarding.',
    defaultOpen: true,
  },
  {
    id: 'faq-2',
    category: 'booking',
    question: 'How do Ladies Seats work on the seat map?',
    answer:
      'Seats shaded in Soft Pink are reserved for female passengers. If a female passenger books one seat of a paired row, the adjacent seat is automatically marked for female co-travelers.',
  },
  {
    id: 'faq-3',
    category: 'cancellation',
    question: 'What is the cancellation and refund policy?',
    answer:
      'Cancellations made 24+ hours before departure receive a 90% refund. Cancellations 6–24 hours prior receive 70%, and 2–6 hours prior receive 50%. Refunds arrive in 3–5 business days.',
  },
  {
    id: 'faq-4',
    category: 'boarding',
    question: 'How early should I reach the boarding point?',
    answer:
      'We recommend arriving at your selected boarding point at least 15 minutes before the scheduled departure time. Live coach tracking links are shared 2 hours before departure.',
  },
  {
    id: 'faq-5',
    category: 'boarding',
    question: 'Are charging ports and blankets provided in AC Sleepers?',
    answer:
      'Yes, all NBS & KBS Travels AC Sleeper coaches include individual USB/220V charging sockets, reading lamps, and freshly laundered blankets and pillows.',
  },
];

const FAQ_TABS = [
  { id: 'all', label: 'All Questions' },
  { id: 'booking', label: 'Booking & Seats' },
  { id: 'cancellation', label: 'Cancellations' },
  { id: 'boarding', label: 'Boarding & Travel' },
];

function FaqPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('all');

  const query = searchQuery.trim().toLowerCase();
  const filteredFaqs = STITCH_FAQS.filter(function (item) {
    const catOk = activeCategory === 'all' || item.category === activeCategory;
    const textOk =
      !query ||
      item.question.toLowerCase().includes(query) ||
      item.answer.toLowerCase().includes(query);
    return catOk && textOk;
  });

  return (
    <div className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-12 flex flex-col gap-8">
      <header className="flex flex-col gap-2">
        <h1 className="font-headline text-headline-lg-mobile sm:text-headline-lg text-dark-rose">
          Frequently Asked Questions
        </h1>
        <p className="font-body text-body-lg text-secondary-text">
          Everything you need to know about booking, boarding, and cancelling with
          NBS & KBS Travels.
        </p>
      </header>

      <div className="relative flex items-center">
        <span
          className="material-symbols-outlined text-secondary-text absolute left-3.5 pointer-events-none"
          aria-hidden="true"
        >
          search
        </span>
        <input
          type="search"
          value={searchQuery}
          onChange={function (e) {
            setSearchQuery(e.target.value);
          }}
          placeholder="Search FAQs (e.g. refund, ladies seat, boarding, blanket)..."
          className="w-full pl-11 pr-4 py-3 rounded-DEFAULT bg-surface border border-border-pink text-body-md text-main-text focus:border-dark-rose focus:ring-2 focus:ring-dark-rose/20"
        />
      </div>

      <div className="flex flex-wrap gap-2" role="tablist" aria-label="FAQ categories">
        {FAQ_TABS.map(function (tab) {
          const isActive = activeCategory === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={function () {
                setActiveCategory(tab.id);
              }}
              className={
                isActive
                  ? 'px-4 py-2 rounded-full bg-dark-rose text-on-dark-rose font-label text-label-lg'
                  : 'px-4 py-2 rounded-full bg-surface border border-border-pink text-main-text font-label text-label-lg hover:bg-background-pink'
              }
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {filteredFaqs.length > 0 ? (
        <div className="flex flex-col gap-3">
          {filteredFaqs.map(function (item) {
            return (
              <details
                key={item.id}
                open={item.defaultOpen}
                className="bg-surface rounded-lg border border-border-pink p-5 group"
              >
                <summary className="font-title text-title-md text-dark-rose cursor-pointer flex items-center justify-between gap-4 list-none">
                  <span>{item.question}</span>
                  <span className="material-symbols-outlined text-secondary-text shrink-0 group-open:rotate-180 transition-transform">
                    expand_more
                  </span>
                </summary>
                <p className="mt-3 font-body text-body-md text-secondary-text text-pretty">
                  {item.answer}
                </p>
              </details>
            );
          })}
        </div>
      ) : (
        <div className="bg-surface rounded-lg border border-border-pink p-8 text-center flex flex-col items-center gap-3">
          <span className="material-symbols-outlined text-display-lg-mobile text-secondary-text">
            search_off
          </span>
          <h2 className="font-title text-title-md text-dark-rose">
            No matching FAQs found
          </h2>
          <p className="font-body text-body-md text-secondary-text">
            Try a different keyword or clear your search filter.
          </p>
        </div>
      )}

      <div className="bg-surface rounded-lg border border-border-pink p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h2 className="font-title text-title-md text-dark-rose">
            Still have questions?
          </h2>
          <p className="font-body text-body-md text-secondary-text text-balance">
            Our support team is available 24/7 via phone or email.
          </p>
        </div>
        <Link
          to={ROUTES.CONTACT}
          className="px-5 py-2.5 rounded-DEFAULT bg-sakura-btn text-on-sakura-btn font-label text-label-lg hover:bg-deep-sakura hover:text-on-deep-sakura transition-colors w-fit"
        >
          Contact Us
        </Link>
      </div>
    </div>
  );
}

export default FaqPage;
