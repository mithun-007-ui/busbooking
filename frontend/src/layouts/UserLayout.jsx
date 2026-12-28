import { useEffect, useState } from 'react';
import { Link, NavLink, Navigate, Outlet, useLocation, useNavigate } from 'react-router-dom';
import Navbar from '../components/common/Navbar';
import Footer from '../components/common/Footer';
import { ROUTES } from '../constants/routes';
import { useAuth } from '../context/AuthContext';

const USER_NAV_ITEMS = [
  { label: 'Overview', to: ROUTES.USER_DASHBOARD, icon: 'dashboard' },
  { label: 'My Profile', to: ROUTES.PROFILE, icon: 'person' },
  { label: 'My Bookings', to: ROUTES.MY_BOOKINGS, icon: 'confirmation_number' },
  { label: 'Refund Status', to: ROUTES.REFUND_STATUS, icon: 'currency_rupee' },
  { label: 'Notifications', to: ROUTES.NOTIFICATIONS, icon: 'notifications' },
  { label: 'Account Settings', to: ROUTES.ACCOUNT_SETTINGS, icon: 'settings' },
  { label: 'Help & Support', to: ROUTES.HELP_SUPPORT, icon: 'support_agent' },
];

function getInitials(name) {
  if (!name) return 'AS';
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

/**
 * Stitch Customer Dashboard layout with persistent 3-column sidebar and mobile drawer.
 */
function UserLayout() {
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const { currentUser, isAuthenticated, sessionExpired, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(
    function () {
      if (!isDrawerOpen) return undefined;

      function handleKeyDown(event) {
        if (event.key === 'Escape') {
          setIsDrawerOpen(false);
        }
      }

      window.addEventListener('keydown', handleKeyDown);
      return function () {
        window.removeEventListener('keydown', handleKeyDown);
      };
    },
    [isDrawerOpen]
  );

  if (!isAuthenticated || !currentUser) {
    const sessionMessage = sessionExpired
      ? 'Your session has expired. Please sign in again.'
      : 'Please sign in to access your account.';

    return (
      <Navigate
        to={ROUTES.LOGIN}
        state={{ from: location.pathname, sessionMessage }}
        replace
      />
    );
  }

  async function handleLogout() {
    setIsDrawerOpen(false);
    await logout();
    navigate(ROUTES.LOGIN);
  }

  function renderSidebarContent(onItemClick) {
    return (
      <>
        <div className="flex items-center gap-3 p-3 mb-2 border-b border-border-pink">
          <span className="w-11 h-11 rounded-full bg-soft-pink text-on-soft-pink font-headline text-title-md flex items-center justify-center shrink-0">
            {getInitials(currentUser.fullName)}
          </span>
          <div className="min-w-0">
            <p className="font-title text-title-md text-dark-rose truncate">
              {currentUser.fullName}
            </p>
            <p className="font-label text-label-sm text-secondary-text truncate">
              {currentUser.email}
            </p>
          </div>
        </div>

        <nav aria-label="Customer Dashboard Navigation" className="flex flex-col gap-1">
          {USER_NAV_ITEMS.map(function (item) {
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={onItemClick}
                className={function ({ isActive }) {
                  return `flex items-center gap-3 px-3.5 py-2.5 rounded-DEFAULT font-label text-label-lg transition-colors ${
                    isActive
                      ? 'bg-sakura-btn text-on-sakura-btn'
                      : 'text-main-text hover:bg-background-pink'
                  }`;
                }}
              >
                {function ({ isActive }) {
                  return (
                    <>
                      <span
                        className={`material-symbols-outlined text-title-md ${
                          isActive ? 'text-on-sakura-btn' : 'text-secondary-text'
                        }`}
                      >
                        {item.icon}
                      </span>
                      <span>{item.label}</span>
                    </>
                  );
                }}
              </NavLink>
            );
          })}

          <hr className="my-2 border-border-pink" />

          <button
            type="button"
            onClick={handleLogout}
            className="flex items-center gap-3 px-3.5 py-2.5 rounded-DEFAULT text-error-red hover:bg-error-soft font-label text-label-lg text-left transition-colors"
          >
            <span className="material-symbols-outlined text-title-md">logout</span>
            <span>Logout</span>
          </button>
        </nav>
      </>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-background-pink text-main-text font-body">
      <Navbar />

      <div className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {/* Mobile Account Bar */}
        <div className="lg:hidden mb-5 bg-surface rounded-lg border border-border-pink shadow-sm px-4 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="w-9 h-9 rounded-full bg-soft-pink text-on-soft-pink font-headline text-label-lg flex items-center justify-center shrink-0">
              {getInitials(currentUser.fullName)}
            </span>
            <div className="min-w-0">
              <p className="font-title text-body-md font-semibold text-dark-rose truncate">
                {currentUser.fullName}
              </p>
              <p className="font-label text-label-sm text-secondary-text">My Account</p>
            </div>
          </div>

          <button
            type="button"
            onClick={function () {
              setIsDrawerOpen(true);
            }}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-DEFAULT border border-border-pink bg-background-pink text-dark-rose font-label text-label-sm"
          >
            <span className="material-symbols-outlined text-title-md">menu</span>
            <span>Menu</span>
          </button>
        </div>

        {/* Mobile Sidebar Drawer */}
        {isDrawerOpen && (
          <div
            className="fixed inset-0 z-50 lg:hidden flex bg-main-text/50"
            role="dialog"
            aria-modal="true"
            aria-label="Account Menu"
            onClick={function () {
              setIsDrawerOpen(false);
            }}
          >
            <aside
              className="rounded-r-xl bg-surface text-main-text border-r border-border-pink shadow-xl p-5 max-w-xs w-full h-full flex flex-col gap-2 overflow-y-auto"
              onClick={function (event) {
                event.stopPropagation();
              }}
            >
              <div className="flex items-center justify-between pb-3 border-b border-border-pink mb-2">
                <h2 className="font-title text-title-md text-dark-rose">Account Menu</h2>
                <button
                  type="button"
                  aria-label="Close menu"
                  onClick={function () {
                    setIsDrawerOpen(false);
                  }}
                  className="p-1.5 rounded-DEFAULT text-secondary-text hover:bg-background-pink"
                >
                  <span className="material-symbols-outlined">close</span>
                </button>
              </div>
              {renderSidebarContent(function () {
                setIsDrawerOpen(false);
              })}
            </aside>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <aside className="hidden lg:flex lg:col-span-3 lg:sticky lg:top-24 bg-surface rounded-lg border border-border-pink shadow-sm p-4 flex-col gap-2">
            {renderSidebarContent(undefined)}
          </aside>

          <main className="lg:col-span-9 flex flex-col gap-6 min-w-0">
            <Outlet />
          </main>
        </div>
      </div>

      <Footer />
    </div>
  );
}

export default UserLayout;
