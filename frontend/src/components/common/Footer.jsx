import { Link, useLocation, useNavigate } from 'react-router-dom';
import SakuraBlossom from './SakuraBlossom';
import { ROUTES } from '../../constants/routes';

function Footer() {
  const location = useLocation();
  const navigate = useNavigate();

  function handleAboutClick(event) {
    if (location.pathname === ROUTES.HOME) {
      event.preventDefault();
      const aboutSection = document.getElementById('about');
      if (aboutSection) {
        aboutSection.scrollIntoView({ behavior: 'smooth' });
      }
      if (location.hash !== '#about') {
        navigate(`${ROUTES.HOME}#about`, { replace: true });
      }
    }
  }

  return (
    <footer className="bg-section-pink text-main-text border-t border-border-pink mt-auto no-print">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
        <div className="flex flex-col gap-3">
          <Link to={ROUTES.HOME} className="flex items-center gap-2 w-fit">
            <span
              className="w-9 h-9 rounded-full overflow-hidden flex items-center justify-center shrink-0"
              aria-hidden="true"
            >
              <SakuraBlossom className="w-4 h-4" />
            </span>
            <span className="font-headline text-title-md text-main-text">
              NBS & KBS Travels
            </span>
          </Link>
          <p className="font-body text-body-md text-secondary-text text-pretty">
            Reliable intercity bus ticketing across India with transparent fares and verified
            coaches.
          </p>
        </div>

        <div>
          <h3 className="font-title text-title-md text-main-text mb-3">Quick Links</h3>
          <ul className="flex flex-col gap-2 font-body text-body-md text-secondary-text">
            <li>
              <Link to={ROUTES.HOME} className="hover:text-deep-pink transition-colors">
                Home
              </Link>
            </li>
            <li>
              <Link to={ROUTES.SEARCH} className="hover:text-deep-pink transition-colors">
                Bus Tickets
              </Link>
            </li>
            <li>
              <Link to={ROUTES.USER_DASHBOARD} className="hover:text-deep-pink transition-colors">
                My Bookings
              </Link>
            </li>
            <li>
              <Link
                to={`${ROUTES.HOME}#about`}
                onClick={handleAboutClick}
                className="hover:text-deep-pink transition-colors"
              >
                About
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="font-title text-title-md text-main-text mb-3">Support</h3>
          <ul className="flex flex-col gap-2 font-body text-body-md text-secondary-text">
            <li>
              <Link to={ROUTES.HELP_SUPPORT} className="hover:text-deep-pink transition-colors">
                Help & Support
              </Link>
            </li>
            <li>
              <Link to={ROUTES.FAQ} className="hover:text-deep-pink transition-colors">
                FAQ
              </Link>
            </li>
            <li>
              <Link to={ROUTES.TERMS_CONDITIONS} className="hover:text-deep-pink transition-colors">
                Terms & Conditions
              </Link>
            </li>
            <li>
              <Link to={ROUTES.PRIVACY_POLICY} className="hover:text-deep-pink transition-colors">
                Privacy Policy
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="font-title text-title-md text-main-text mb-3">Contact Us</h3>
          <ul className="flex flex-col gap-2 font-body text-body-md text-secondary-text">
            <li> Sathy Main Road, near Kovai Residency Car Parking / opposite G.P. Hospital, Gandhipuram, Coimbatore, Tamil Nadu 641012</li>
            <li className="tabular-nums">+91 7418720127</li>
            <li>sakura@gmail.com</li>
          </ul>
        </div>
      </div>

      <div className="border-t border-border-pink py-4 text-center font-label text-label-sm text-secondary-text">
        © 2026 NBS & KBS Travels Pvt. Ltd. All rights reserved.
      </div>
    </footer>
  );
}

export default Footer;
