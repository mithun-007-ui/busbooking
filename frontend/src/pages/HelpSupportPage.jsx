import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ROUTES } from '../constants/routes';
import { useAuth } from '../context/AuthContext';
import { loadFromStorage, saveToStorage } from '../services/storageService';

const COMPLAINTS_STORAGE_KEY = 'sakura_complaints';

const COMPLAINT_CATEGORIES = [
  'Bus Delay',
  'Bus Cancellation',
  'Seat Issue',
  'Payment Issue',
  'Staff Behaviour',
  'Boarding Point Issue',
  'Other',
];

const SUPPORT_FAQS = [
  {
    q: 'How can I book a bus ticket?',
    a: 'Select your From city, To city, and Journey Date on the homepage, click Search Buses, choose your preferred coach and seats, select boarding/dropping points, enter passenger details, and confirm your booking.',
  },
  {
    q: 'How can I select my seats?',
    a: 'Click "View Seats" on any bus card in the Search Results page. Available seats are shown in white, occupied seats in grey, female-reserved seats in light pink, and your selected seats in orange.',
  },
  {
    q: 'How can I cancel my booking?',
    a: 'Open My Bookings from the top navigation bar, locate your confirmed booking, click "Cancel Booking", and confirm in the popup.',
  },
  {
    q: 'How can I check my booking status?',
    a: 'Visit the My Bookings page to see whether your ticket status is Confirmed, Cancelled, or Completed.',
  },
  {
    q: 'Where can I find my booking ID?',
    a: 'Your unique Booking ID (for example, SKR-884920) is displayed on the Booking Confirmation screen and on every card inside My Bookings.',
  },
  {
    q: 'How can I apply a coupon?',
    a: 'You can pick an offer on the homepage or enter a valid coupon code (such as SAKURA15 or SAVE100) inside the Apply Coupon box on the Booking Review page.',
  },
  {
    q: 'How can I track my bus?',
    a: 'Click "Track Bus" in the navigation bar or on a confirmed booking in My Bookings to view the simulated route map, journey status, and stop timeline.',
  },
  {
    q: 'How can I update passenger details?',
    a: 'Before confirming your booking, click "Edit" in the Passenger & Contact Details section on the Booking Review page to return to Phase 3 and update traveler details.',
  },
  {
    q: 'How can I contact customer support?',
    a: 'Use the demo phone number or email listed in the Contact Information section on this page, or submit a complaint using the form below when logged in.',
  },
  {
    q: 'What should I do if my booking is not displayed?',
    a: 'Make sure you are logged in with the same demo account used when confirming the booking, and check the "All Bookings" filter tab in My Bookings.',
  },
];

function getComplaintStatusClasses(status) {
  if (status === 'Resolved') {
    return 'bg-[#F0FDF4] text-[#16A34A] border border-[#BBF7D0]';
  }
  if (status === 'Under Review') {
    return 'bg-[#FFFBEB] text-[#D97706] border border-[#FDE68A]';
  }
  return 'bg-[#FFF3F0] text-[#E65313] border border-[#E65313]/30';
}

function HelpSupportPage() {
  const { currentUser, isAuthenticated } = useAuth();

  const [faqSearch, setFaqSearch] = useState('');
  const [openFaqIndex, setOpenFaqIndex] = useState(0);

  const [complaints, setComplaints] = useState(function () {
    return loadFromStorage(COMPLAINTS_STORAGE_KEY, []);
  });

  useEffect(
    function () {
      saveToStorage(COMPLAINTS_STORAGE_KEY, complaints);
    },
    [complaints]
  );

  // Complaint Form State
  const [bookingId, setBookingId] = useState('');
  const [category, setCategory] = useState('Bus Delay');
  const [subject, setSubject] = useState('');
  const [description, setDescription] = useState('');
  const [contactEmail, setContactEmail] = useState(
    (currentUser && currentUser.email) || ''
  );
  const [mobileNumber, setMobileNumber] = useState(
    (currentUser && currentUser.phone) || ''
  );
  const [formErrors, setFormErrors] = useState({});
  const [submittedComplaintId, setSubmittedComplaintId] = useState('');

  // Keep email & phone synced if user logs in
  useEffect(
    function () {
      if (currentUser) {
        if (!contactEmail) setContactEmail(currentUser.email || '');
        if (!mobileNumber) setMobileNumber(currentUser.phone || '');
      }
    },
    [currentUser]
  );

  const cleanFaqQuery = faqSearch.trim().toLowerCase();
  const visibleFaqs = SUPPORT_FAQS.filter(function (item) {
    if (!cleanFaqQuery) return true;
    return `${item.q} ${item.a}`.toLowerCase().includes(cleanFaqQuery);
  });

  // Logged-in user's own private complaints only
  const userComplaints = currentUser
    ? complaints.filter(function (item) {
        return item.userId === currentUser.id;
      })
    : [];

  function handleComplaintSubmit(event) {
    event.preventDefault();
    setSubmittedComplaintId('');

    const nextErrors = {};
    if (!bookingId.trim()) {
      nextErrors.bookingId = 'Booking ID is required.';
    }
    if (!subject.trim()) {
      nextErrors.subject = 'Subject is required.';
    }
    if (!description.trim()) {
      nextErrors.description = 'Description is required.';
    }
    if (
      !contactEmail.trim() ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactEmail.trim())
    ) {
      nextErrors.contactEmail = 'Please enter a valid email address.';
    }
    if (!/^\d{10}$/.test(mobileNumber.trim())) {
      nextErrors.mobileNumber = 'Mobile number must contain 10 digits.';
    }

    setFormErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    const randomNum = Math.floor(100000 + Math.random() * 900000);
    const newId = `CMP-${randomNum}`;

    const newComplaint = {
      id: newId,
      userId: currentUser.id,
      bookingId: bookingId.trim().toUpperCase(),
      category: category,
      subject: subject.trim(),
      description: description.trim(),
      contactEmail: contactEmail.trim(),
      mobileNumber: mobileNumber.trim(),
      submittedAt: new Date().toISOString().slice(0, 10),
      status: 'Submitted',
    };

    setComplaints([newComplaint, ...complaints]);
    setSubmittedComplaintId(newId);
    setBookingId('');
    setSubject('');
    setDescription('');
    setFormErrors({});
  }

  return (
    <div className="flex-1 bg-[#FBF5EF] text-[#222222] font-body">
      <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col gap-8">
        {/* Page Header */}
        <section className="bg-white rounded-[12px] border border-[#E5E2DE] shadow-sm p-6 sm:p-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-headline text-headline-lg-mobile sm:text-headline-lg text-[#222222]">
              Help &amp; Support
            </h1>
            <p className="font-body text-body-md text-[#68717E] mt-1">
              Find quick answers, view demo support contact details, or submit a
              complaint.
            </p>
          </div>
          <Link
            to={ROUTES.MY_BOOKINGS}
            className="px-5 py-2.5 rounded-[10px] bg-[#E65313] text-white font-label text-label-lg hover:bg-[#D94A0D] transition-colors"
          >
            My Bookings
          </Link>
        </section>

        {/* Demo Contact Information */}
        <section className="bg-white rounded-[12px] border border-[#E5E2DE] shadow-sm p-6 flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#E5E2DE]">
            <h2 className="font-headline text-headline-md text-[#222222]">
              Contact Information
            </h2>
            <span className="px-3 py-1 rounded-full bg-[#FFF3F0] text-[#E65313] font-label text-label-sm font-semibold">
              Demo Contact Details
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-4 rounded-[10px] bg-[#FBF5EF] border border-[#E5E2DE]">
              <span className="block font-label text-label-sm text-[#68717E]">
                Customer Support Phone (Demo)
              </span>
              <p className="font-title text-title-md text-[#222222] tabular-nums mt-1">
                +91 80 4123 7890
              </p>
            </div>

            <div className="p-4 rounded-[10px] bg-[#FBF5EF] border border-[#E5E2DE]">
              <span className="block font-label text-label-sm text-[#68717E]">
                Support Email (Demo)
              </span>
              <p className="font-title text-title-md text-[#222222] mt-1 break-all">
                support@nbskbstravels.in
              </p>
            </div>

            <div className="p-4 rounded-[10px] bg-[#FBF5EF] border border-[#E5E2DE]">
              <span className="block font-label text-label-sm text-[#68717E]">
                Working Hours (Demo)
              </span>
              <p className="font-title text-title-md text-[#222222] mt-1">
                Mon – Sun, 6:00 AM – 11:00 PM
              </p>
            </div>
          </div>
        </section>

        {/* Frequently Asked Questions (10 Accordion Items) */}
        <section className="bg-white rounded-[12px] border border-[#E5E2DE] shadow-sm p-6 flex flex-col gap-5">
          <div className="flex flex-wrap items-center justify-between gap-4 pb-3 border-b border-[#E5E2DE]">
            <div>
              <h2 className="font-headline text-headline-md text-[#222222]">
                Frequently Asked Questions
              </h2>
              <p className="font-body text-body-md text-[#68717E] mt-0.5">
                Quick answers to common booking and travel questions.
              </p>
            </div>

            <input
              type="search"
              value={faqSearch}
              onChange={function (event) {
                setFaqSearch(event.target.value);
              }}
              placeholder="Search FAQs..."
              className="w-full sm:w-64 px-3.5 py-2 rounded-[10px] border border-[#E5E2DE] bg-[#FBF5EF] text-body-md text-[#222222] focus:border-[#E65313]"
            />
          </div>

          <div className="flex flex-col gap-3">
            {visibleFaqs.map(function (item, index) {
              const isOpen = openFaqIndex === index;
              return (
                <div
                  key={item.q}
                  className="rounded-[10px] border border-[#E5E2DE] bg-[#FBF5EF]/60 overflow-hidden"
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={function () {
                      setOpenFaqIndex(isOpen ? -1 : index);
                    }}
                    className="w-full text-left px-4 py-3.5 flex items-center justify-between gap-3 font-title text-title-md text-[#222222] hover:bg-[#FFF3F0]/70 transition-colors"
                  >
                    <span>
                      {index + 1}. {item.q}
                    </span>
                    <span
                      className={`material-symbols-outlined text-[#E65313] transition-transform duration-200 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    >
                      expand_more
                    </span>
                  </button>
                  {isOpen && (
                    <div className="px-4 pb-4 pt-1 font-body text-body-md text-[#68717E] border-t border-[#E5E2DE]/70 bg-white">
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* Submit a Complaint & My Complaints */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Submit a Complaint Form */}
          <section className="lg:col-span-6 bg-white rounded-[12px] border border-[#E5E2DE] shadow-sm p-6 flex flex-col gap-4">
            <header className="pb-3 border-b border-[#E5E2DE]">
              <h2 className="font-headline text-headline-md text-[#222222]">
                Submit a Complaint
              </h2>
              <p className="font-body text-body-md text-[#68717E] mt-0.5">
                Report an issue with a booking, coach, or boarding point.
              </p>
            </header>

            {submittedComplaintId && (
              <div
                role="status"
                className="px-4 py-3 rounded-[10px] bg-[#F0FDF4] text-[#166534] border border-[#BBF7D0] font-body text-body-md"
              >
                Complaint submitted successfully! Your Complaint ID is{' '}
                <strong className="font-mono">{submittedComplaintId}</strong>.
              </div>
            )}

            {!isAuthenticated || !currentUser ? (
              <div className="p-4 rounded-[10px] bg-[#FBF5EF] border border-[#E5E2DE] flex flex-col gap-3">
                <p className="font-body text-body-md text-[#68717E]">
                  Please log in to submit a complaint or view your private
                  complaint history.
                </p>
                <div className="flex flex-wrap gap-2">
                  <Link
                    to={ROUTES.LOGIN}
                    className="px-4 py-2 rounded-[10px] bg-[#E65313] text-white font-label text-label-sm hover:bg-[#D94A0D] transition-colors"
                  >
                    Login
                  </Link>
                  <Link
                    to={ROUTES.REGISTER}
                    className="px-4 py-2 rounded-[10px] border border-[#E5E2DE] bg-white text-[#222222] font-label text-label-sm hover:border-[#E65313] transition-colors"
                  >
                    Sign Up
                  </Link>
                </div>
              </div>
            ) : (
              <form
                onSubmit={handleComplaintSubmit}
                noValidate
                className="flex flex-col gap-4"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <label className="flex flex-col gap-1.5">
                    <span className="font-label text-label-sm text-[#222222]">
                      Booking ID
                    </span>
                    <input
                      type="text"
                      value={bookingId}
                      onChange={function (event) {
                        setBookingId(event.target.value);
                      }}
                      placeholder="e.g. SKR-884920"
                      className="px-3.5 py-2.5 rounded-[10px] border border-[#E5E2DE] bg-white font-mono text-body-md text-[#222222] focus:border-[#E65313]"
                    />
                    {formErrors.bookingId && (
                      <span className="text-[12.5px] text-[#E40014] font-medium">
                        {formErrors.bookingId}
                      </span>
                    )}
                  </label>

                  <label className="flex flex-col gap-1.5">
                    <span className="font-label text-label-sm text-[#222222]">
                      Complaint Category
                    </span>
                    <select
                      value={category}
                      onChange={function (event) {
                        setCategory(event.target.value);
                      }}
                      className="px-3.5 py-2.5 rounded-[10px] border border-[#E5E2DE] bg-white text-body-md text-[#222222] focus:border-[#E65313]"
                    >
                      {COMPLAINT_CATEGORIES.map(function (cat) {
                        return (
                          <option key={cat} value={cat}>
                            {cat}
                          </option>
                        );
                      })}
                    </select>
                  </label>
                </div>

                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-label-sm text-[#222222]">
                    Subject
                  </span>
                  <input
                    type="text"
                    value={subject}
                    onChange={function (event) {
                      setSubject(event.target.value);
                    }}
                    placeholder="Brief summary of the issue"
                    className="px-3.5 py-2.5 rounded-[10px] border border-[#E5E2DE] bg-white text-body-md text-[#222222] focus:border-[#E65313]"
                  />
                  {formErrors.subject && (
                    <span className="text-[12.5px] text-[#E40014] font-medium">
                      {formErrors.subject}
                    </span>
                  )}
                </label>

                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-label-sm text-[#222222]">
                    Description
                  </span>
                  <textarea
                    rows={3}
                    value={description}
                    onChange={function (event) {
                      setDescription(event.target.value);
                    }}
                    placeholder="Describe what happened..."
                    className="px-3.5 py-2.5 rounded-[10px] border border-[#E5E2DE] bg-white text-body-md text-[#222222] focus:border-[#E65313]"
                  />
                  {formErrors.description && (
                    <span className="text-[12.5px] text-[#E40014] font-medium">
                      {formErrors.description}
                    </span>
                  )}
                </label>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <label className="flex flex-col gap-1.5">
                    <span className="font-label text-label-sm text-[#222222]">
                      Contact Email
                    </span>
                    <input
                      type="email"
                      value={contactEmail}
                      onChange={function (event) {
                        setContactEmail(event.target.value);
                      }}
                      placeholder="you@example.in"
                      className="px-3.5 py-2.5 rounded-[10px] border border-[#E5E2DE] bg-white text-body-md text-[#222222] focus:border-[#E65313]"
                    />
                    {formErrors.contactEmail && (
                      <span className="text-[12.5px] text-[#E40014] font-medium">
                        {formErrors.contactEmail}
                      </span>
                    )}
                  </label>

                  <label className="flex flex-col gap-1.5">
                    <span className="font-label text-label-sm text-[#222222]">
                      Mobile Number
                    </span>
                    <input
                      type="tel"
                      inputMode="numeric"
                      maxLength={10}
                      value={mobileNumber}
                      onChange={function (event) {
                        setMobileNumber(event.target.value);
                      }}
                      placeholder="10-digit mobile number"
                      className="px-3.5 py-2.5 rounded-[10px] border border-[#E5E2DE] bg-white text-body-md text-[#222222] tabular-nums focus:border-[#E65313]"
                    />
                    {formErrors.mobileNumber && (
                      <span className="text-[12.5px] text-[#E40014] font-medium">
                        {formErrors.mobileNumber}
                      </span>
                    )}
                  </label>
                </div>

                <button
                  type="submit"
                  className="w-full py-3 rounded-[10px] bg-[#E65313] text-white font-label text-label-lg hover:bg-[#D94A0D] transition-colors"
                >
                  Submit Complaint
                </button>
              </form>
            )}
          </section>

          {/* My Complaints Section */}
          <section className="lg:col-span-6 bg-white rounded-[12px] border border-[#E5E2DE] shadow-sm p-6 flex flex-col gap-4">
            <header className="pb-3 border-b border-[#E5E2DE]">
              <h2 className="font-headline text-headline-md text-[#222222]">
                My Complaints
              </h2>
              <p className="font-body text-body-md text-[#68717E] mt-0.5">
                Track the demo status of your submitted support complaints.
              </p>
            </header>

            {!isAuthenticated || !currentUser ? (
              <p className="font-body text-body-md text-[#68717E]">
                Log in to view your submitted complaints.
              </p>
            ) : userComplaints.length === 0 ? (
              <div className="p-6 rounded-[10px] bg-[#FBF5EF] border border-[#E5E2DE] text-center font-body text-body-md text-[#68717E]">
                You have not submitted any complaints yet.
              </div>
            ) : (
              <div className="flex flex-col gap-3">
                {userComplaints.map(function (item) {
                  return (
                    <article
                      key={item.id}
                      className="p-4 rounded-[10px] bg-[#FBF5EF] border border-[#E5E2DE] flex flex-col gap-2"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-mono text-mono-md font-semibold text-[#E65313]">
                          {item.id}
                        </span>
                        <span
                          className={`px-3 py-0.5 rounded-full font-label text-[12px] font-semibold ${getComplaintStatusClasses(
                            item.status
                          )}`}
                        >
                          {item.status}
                        </span>
                      </div>

                      <h3 className="font-title text-title-md text-[#222222]">
                        {item.subject}
                      </h3>

                      <div className="flex flex-wrap items-center gap-3 text-[13px] text-[#68717E]">
                        <span>Booking: {item.bookingId}</span>
                        <span>•</span>
                        <span>{item.category}</span>
                        <span>•</span>
                        <span className="tabular-nums">{item.submittedAt}</span>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}

export default HelpSupportPage;
