import { Link } from 'react-router-dom';
import SakuraBlossom from './SakuraBlossom';
import { ROUTES } from '../../constants/routes';

function AuthHeader({ linkTo = ROUTES.HOME, linkLabel = 'Back to Home' }) {
  return (
    <header className="bg-surface text-main-text border-b border-border-pink shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        <Link to={ROUTES.HOME} className="flex items-center gap-2.5 shrink-0">
          <span
            className="w-10 h-10 rounded-full overflow-hidden flex items-center justify-center shrink-0"
            aria-hidden="true"
          >
            <SakuraBlossom className="w-5 h-5" />
          </span>
          <span className="font-headline text-headline-md text-main-text tracking-tight">
            NBS &amp; KBS Travels
          </span>
        </Link>

        <Link
          to={linkTo}
          className="font-label text-label-lg text-secondary-text hover:text-deep-sakura-pink transition-colors duration-state-change"
        >
          {linkLabel}
        </Link>
      </div>
    </header>
  );
}

export default AuthHeader;
