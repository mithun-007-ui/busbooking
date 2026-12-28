import { Link } from 'react-router-dom';
import { ROUTES } from '../constants/routes';

function NotFoundPage() {
  return (
    <div className="flex-1 flex items-center justify-center px-4 py-16">
      <div className="w-full max-w-lg bg-surface rounded-lg border border-border-pink shadow-sm p-8 sm:p-10 text-center flex flex-col items-center gap-5">
        <span className="w-16 h-16 rounded-full bg-soft-pink text-on-soft-pink flex items-center justify-center">
          <span className="material-symbols-outlined text-display-lg-mobile">
            directions_bus
          </span>
        </span>
        <div className="flex flex-col items-center gap-2">
          <span className="inline-flex px-3 py-1 rounded-full bg-soft-pink text-on-soft-pink font-mono text-mono-md">
            ERROR 404
          </span>
          <h1 className="font-headline text-headline-lg-mobile sm:text-headline-lg text-dark-rose">
            Route Not Found
          </h1>
          <p className="font-body text-body-md text-secondary-text text-pretty">
            The page or bus route you are looking for does not exist or may have moved.
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <Link
            to={ROUTES.HOME}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-DEFAULT bg-sakura-btn text-on-sakura-btn font-label text-label-lg hover:bg-deep-sakura hover:text-on-deep-sakura transition-colors"
          >
            <span className="material-symbols-outlined text-title-md">home</span>
            <span>Back to Home</span>
          </Link>
          <Link
            to={ROUTES.SEARCH}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-DEFAULT border border-border-pink text-dark-rose font-label text-label-lg hover:bg-background-pink transition-colors"
          >
            <span>Search Buses</span>
          </Link>
        </div>
      </div>
    </div>
  );
}

export default NotFoundPage;
