import { Link } from 'react-router-dom';
import StatusBadge from '../components/common/StatusBadge';
import { ROUTES, getBookingDetailsPath } from '../constants/routes';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';

function UserDashboardPage() {
  const { currentUser } = useAuth();
  const { bookings } = useData();

  const userBookings = bookings.filter(function (b) {
    return (
      !currentUser ||
      b.userId === currentUser.id ||
      b.contactEmail === currentUser.email
    );
  });

  const upcomingCount = userBookings.filter(function (b) {
    return b.status === 'Confirmed' || b.status === 'Upcoming' || b.status === 'Pending';
  }).length;

  const savedTravelersCount =
    (currentUser &&
      Array.isArray(currentUser.savedTravelers) &&
      currentUser.savedTravelers.length) ||
    3;

  const firstName =
    (currentUser && currentUser.fullName && currentUser.fullName.split(' ')[0]) ||
    'Aarav';

  const nextUpcoming = userBookings.find(function (b) {
    return b.status === 'Confirmed' || b.status === 'Upcoming';
  });

  return (
    <div className="flex flex-col gap-6">
      {/* Welcome Header */}
      <div className="bg-surface rounded-lg border border-border-pink shadow-sm p-6 flex flex-wrap items-center justify-between gap-4">
        <div className="min-w-0">
          <h1 className="font-headline text-headline-lg-mobile sm:text-headline-lg text-dark-rose">
            Welcome back, {firstName}
          </h1>
          <p className="font-body text-body-md text-secondary-text mt-1">
            Manage your upcoming intercity journeys, e-tickets, and traveler profile.
          </p>
        </div>
        <Link
          to={ROUTES.HOME}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-DEFAULT bg-sakura-btn text-on-sakura-btn font-label text-label-lg hover:bg-deep-sakura hover:text-on-deep-sakura transition-colors shrink-0"
        >
          <span className="material-symbols-outlined text-title-md">add</span>
          <span>Book New Ticket</span>
        </Link>
      </div>

      {/* Summary Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <article className="bg-surface rounded-lg border border-border-pink shadow-sm p-5 flex flex-col gap-1">
          <span className="font-label text-label-sm text-secondary-text">
            Total Bookings
          </span>
          <span className="font-headline text-headline-lg text-dark-rose tabular-nums">
            {userBookings.length}
          </span>
          <span className="font-body text-body-md text-secondary-text">
            Across Indian bus corridors
          </span>
        </article>

        <article className="bg-surface rounded-lg border border-border-pink shadow-sm p-5 flex flex-col gap-1">
          <span className="font-label text-label-sm text-secondary-text">
            Upcoming Journeys
          </span>
          <span className="font-headline text-headline-lg text-dark-rose tabular-nums">
            {upcomingCount}
          </span>
          <span className="font-body text-body-md text-secondary-text">
            {nextUpcoming
              ? `Next: ${nextUpcoming.from} → ${nextUpcoming.to}`
              : 'No upcoming trips'}
          </span>
        </article>

        <article className="bg-surface rounded-lg border border-border-pink shadow-sm p-5 flex flex-col gap-1">
          <span className="font-label text-label-sm text-secondary-text">
            Saved Travelers
          </span>
          <span className="font-headline text-headline-lg text-dark-rose tabular-nums">
            {savedTravelersCount}
          </span>
          <span className="font-body text-body-md text-secondary-text">
            Ready for 1-click checkout
          </span>
        </article>
      </div>

      {/* Recent Booking History */}
      <div className="bg-surface rounded-lg border border-border-pink shadow-sm p-6 flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-border-pink">
          <h2 className="font-headline text-headline-md text-dark-rose min-w-0">
            Recent Booking History
          </h2>
          <Link
            to={ROUTES.MY_BOOKINGS}
            className="font-label text-label-lg text-dark-rose hover:underline shrink-0"
          >
            View All
          </Link>
        </div>

        {userBookings.length === 0 ? (
          <div className="py-8 text-center flex flex-col items-center gap-3">
            <span className="w-12 h-12 rounded-full bg-soft-pink text-on-soft-pink flex items-center justify-center">
              <span className="material-symbols-outlined">confirmation_number</span>
            </span>
            <p className="font-body text-body-md text-secondary-text">
              You have no bookings yet. Book your first journey today!
            </p>
            <Link
              to={ROUTES.SEARCH}
              className="px-5 py-2 rounded-DEFAULT bg-sakura-btn text-on-sakura-btn font-label text-label-lg"
            >
              Search Buses
            </Link>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {userBookings.slice(0, 4).map(function (bk) {
              return (
                <article
                  key={bk.id}
                  className="bg-surface rounded-lg border border-border-pink shadow-sm p-5 flex flex-wrap items-center justify-between gap-4"
                >
                  <div className="flex flex-col gap-1">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="font-mono text-mono-md text-dark-rose">
                        {bk.id}
                      </span>
                      <StatusBadge status={bk.status} />
                    </div>
                    <h3 className="font-title text-title-md text-dark-rose">
                      {bk.from} → {bk.to}
                    </h3>
                    <p className="font-body text-body-md text-secondary-text">
                      {bk.operatorName} • {bk.journeyDate} • Seats:{' '}
                      <span className="font-mono text-main-text">
                        {(bk.seats || []).join(', ')}
                      </span>
                    </p>
                  </div>

                  <div className="flex items-center gap-4">
                    <span className="font-headline text-headline-md text-dark-rose tabular-nums">
                      ₹{Number(bk.totalFare || 0).toLocaleString('en-IN')}
                    </span>
                    <Link
                      to={getBookingDetailsPath(bk.id)}
                      className="px-4 py-2 rounded-DEFAULT bg-sakura-btn text-on-sakura-btn font-label text-label-lg hover:bg-deep-sakura hover:text-on-deep-sakura transition-colors"
                    >
                      View Details
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

export default UserDashboardPage;
