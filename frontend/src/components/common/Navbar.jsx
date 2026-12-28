import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import SakuraBlossom from './SakuraBlossom';
import { ROUTES } from '../../constants/routes';
import { useAuth } from '../../context/AuthContext';

const NAV_ITEMS = [
  { label: 'Home', to: ROUTES.HOME, end: true },
  { label: 'Bus Tickets', to: ROUTES.SEARCH },
  { label: 'My Bookings', to: ROUTES.MY_BOOKINGS },
  { label: 'Contact Us', to: ROUTES.CONTACT },
];

function getInitials(name) {
  if (!name) return 'ST';
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function Navbar() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const dropdownRef = useRef(null);
  const { currentUser, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(function () {
    function handleOutsideClick(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsUserMenuOpen(false);
      }
    }

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        setIsUserMenuOpen(false);
        setIsMobileMenuOpen(false);
      }
    }

    document.addEventListener('mousedown', handleOutsideClick);
    window.addEventListener('keydown', handleKeyDown);
    return function () {
      document.removeEventListener('mousedown', handleOutsideClick);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  async function handleLogout() {
    setIsUserMenuOpen(false);
    setIsMobileMenuOpen(false);
    await logout();
    navigate(ROUTES.LOGIN);
  }

  function getDesktopNavClass({ isActive }) {
    const base =
      'font-label text-label-lg py-1 whitespace-nowrap transition-colors duration-state-change';
    return isActive
      ? `${base} text-deep-sakura-pink border-b-2 border-deep-sakura-pink`
      : `${base} text-secondary-text hover:text-deep-sakura-pink`;
  }

  function getMobileNavClass({ isActive }) {
    const base = 'px-3 py-2.5 rounded-DEFAULT font-label text-label-lg transition-colors';
    return isActive
      ? `${base} bg-light-pink text-deep-sakura-pink`
      : `${base} text-secondary-text hover:bg-background-pink hover:text-main-text font-body text-body-md`;
  }

  return (
    <>
      <header className="sticky top-0 z-40 bg-surface text-main-text border-b border-border-pink shadow-sm no-print">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-8">
            <Link
              to={ROUTES.HOME}
              onClick={function () {
                setIsMobileMenuOpen(false);
              }}
              className="flex items-center gap-2.5 shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-dark-rose rounded-DEFAULT"
            >
              <span
                className="w-10 h-10 rounded-full overflow-hidden flex items-center justify-center shrink-0"
                aria-hidden="true"
              >
                <SakuraBlossom className="w-5 h-5" />
              </span>
              <span className="font-headline text-headline-md text-main-text tracking-tight">
                NBS & KBS Travels
              </span>
            </Link>

            <nav className="hidden lg:flex items-center gap-4 xl:gap-6" aria-label="Main navigation">
              {NAV_ITEMS.map(function (item) {
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end}
                    className={getDesktopNavClass}
                  >
                    {item.label}
                  </NavLink>
                );
              })}
            </nav>
          </div>

          <div className="hidden lg:flex items-center gap-3">
            {isAuthenticated && currentUser ? (
              <div className="relative" ref={dropdownRef}>
                <button
                  type="button"
                  aria-expanded={isUserMenuOpen}
                  onClick={function () {
                    setIsUserMenuOpen(function (prev) {
                      return !prev;
                    });
                  }}
                  className="flex items-center gap-2.5 px-3 py-1.5 rounded-full bg-light-pink hover:bg-soft-pink transition-colors duration-state-change"
                >
                  <span className="w-8 h-8 rounded-full bg-soft-pink text-main-text font-headline text-label-lg flex items-center justify-center">
                    {getInitials(currentUser.fullName)}
                  </span>
                  <span className="font-label text-label-lg text-main-text">
                    {currentUser.fullName}
                  </span>
                  <span className="material-symbols-outlined text-title-md">expand_more</span>
                </button>

                {isUserMenuOpen && (
                  <div className="absolute right-0 mt-2 w-56 bg-surface text-main-text rounded-md border border-border-pink shadow-lg py-1.5 z-50">
                    <Link
                      to={ROUTES.MY_BOOKINGS}
                      onClick={function () {
                        setIsUserMenuOpen(false);
                      }}
                      className="flex items-center gap-2.5 px-4 py-2 text-body-md hover:bg-background-pink"
                    >
                      <span className="material-symbols-outlined text-secondary-text">confirmation_number</span>
                      <span>My Bookings</span>
                    </Link>
                    <Link
                      to={ROUTES.PROFILE}
                      onClick={function () {
                        setIsUserMenuOpen(false);
                      }}
                      className="flex items-center gap-2.5 px-4 py-2 text-body-md hover:bg-background-pink"
                    >
                      <span className="material-symbols-outlined text-secondary-text">person</span>
                      <span>My Profile</span>
                    </Link>
                    <hr className="my-1 border-border-pink" />
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="w-full flex items-center gap-2.5 px-4 py-2 text-body-md text-error-red hover:bg-error-soft text-left"
                    >
                      <span className="material-symbols-outlined">logout</span>
                      <span>Logout</span>
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-3">
                <Link
                  to={ROUTES.LOGIN}
                  className="px-4 py-2 rounded-DEFAULT border border-border-gray text-main-text font-label text-label-lg hover:bg-light-pink hover:text-deep-sakura-pink transition-colors duration-state-change"
                >
                  Login
                </Link>
                <Link
                  to={ROUTES.REGISTER}
                  className="px-4 py-2 rounded-DEFAULT bg-sakura-btn text-on-sakura-btn font-label text-label-lg hover:bg-pink-hover active:bg-pink-active transition-colors duration-state-change"
                >
                  Sign Up
                </Link>
              </div>
            )}
          </div>

          <button
            type="button"
            aria-label="Open menu"
            onClick={function () {
              setIsMobileMenuOpen(true);
            }}
            className="lg:hidden p-2 rounded-DEFAULT text-main-text hover:bg-light-pink"
          >
            <span className="material-symbols-outlined">menu</span>
          </button>
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      {isMobileMenuOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden flex bg-main-text/50"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile Navigation"
          onClick={function () {
            setIsMobileMenuOpen(false);
          }}
        >
          <div
            className="rounded-r-xl bg-surface text-main-text border-r border-border-pink shadow-xl p-6 max-w-xs w-full h-full flex flex-col overflow-y-auto"
            onClick={function (event) {
              event.stopPropagation();
            }}
          >
            <header className="flex items-center justify-between gap-4 pb-4 border-b border-border-pink mb-4">
              <h2 className="font-title text-title-md text-dark-rose">NBS & KBS Travels</h2>
              <button
                type="button"
                aria-label="Close dialog"
                onClick={function () {
                  setIsMobileMenuOpen(false);
                }}
                className="p-1.5 rounded-DEFAULT text-secondary-text hover:bg-background-pink"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </header>

            <nav className="flex flex-col gap-2">
              {NAV_ITEMS.map(function (item) {
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end}
                    onClick={function () {
                      setIsMobileMenuOpen(false);
                    }}
                    className={getMobileNavClass}
                  >
                    {item.label}
                  </NavLink>
                );
              })}

              <hr className="my-3 border-border-pink" />

              {isAuthenticated && currentUser ? (
                <>
                  <div className="px-3 py-2 rounded-DEFAULT bg-soft-pink text-on-soft-pink font-label text-label-lg">
                    {currentUser.fullName}
                  </div>
                  <Link
                    to={ROUTES.PROFILE}
                    onClick={function () {
                      setIsMobileMenuOpen(false);
                    }}
                    className="px-3 py-2.5 rounded-DEFAULT border border-border-pink text-main-text font-label text-label-lg hover:bg-background-pink"
                  >
                    My Profile
                  </Link>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="px-3 py-2.5 rounded-DEFAULT border border-error-red/30 text-error-red font-label text-label-lg text-center hover:bg-error-soft"
                  >
                    Logout
                  </button>
                </>
              ) : (
                <>
                  <Link
                    to={ROUTES.LOGIN}
                    onClick={function () {
                      setIsMobileMenuOpen(false);
                    }}
                    className="px-3 py-2.5 rounded-DEFAULT border border-border-pink text-center font-label text-label-lg text-dark-rose"
                  >
                    Login
                  </Link>
                  <Link
                    to={ROUTES.REGISTER}
                    onClick={function () {
                      setIsMobileMenuOpen(false);
                    }}
                    className="px-3 py-2.5 rounded-DEFAULT bg-sakura-btn text-on-sakura-btn text-center font-label text-label-lg"
                  >
                    Sign Up
                  </Link>
                </>
              )}
            </nav>
          </div>
        </div>
      )}
    </>
  );
}

export default Navbar;
