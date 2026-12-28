import { Link } from 'react-router-dom';
import { ROUTES } from '../constants/routes';

function PrivacyPolicyPage() {
  return (
    <div className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-12 flex flex-col gap-8">
      <header className="flex flex-col gap-2">
        <span className="font-label text-label-sm text-secondary-text">
          Effective: December 2026
        </span>
        <h1 className="font-headline text-headline-lg-mobile sm:text-headline-lg text-dark-rose">
          Privacy Policy
        </h1>
        <p className="font-body text-body-lg text-secondary-text">
          How NBS & KBS Travels collects, protects, and uses your passenger and account
          information.
        </p>
      </header>

      <article className="bg-surface rounded-lg border border-border-pink shadow-sm p-6 sm:p-8 flex flex-col gap-6">
        <section className="flex flex-col gap-2">
          <h2 className="font-title text-title-md text-dark-rose">
            1. Information We Collect
          </h2>
          <p className="font-body text-body-md text-secondary-text text-pretty">
            We collect passenger names, age, gender (for seat-allocation rules), email
            address, and mobile number strictly to issue tickets and send boarding
            alerts.
          </p>
        </section>

        <section className="flex flex-col gap-2">
          <h2 className="font-title text-title-md text-dark-rose">
            2. Payment Security
          </h2>
          <p className="font-body text-body-md text-secondary-text text-pretty">
            All UPI, card, and net-banking transactions are processed through PCI-DSS
            compliant payment gateways. NBS & KBS Travels never stores raw card numbers
            or CVV codes.
          </p>
        </section>

        <section className="flex flex-col gap-2">
          <h2 className="font-title text-title-md text-dark-rose">
            3. Your Data Controls
          </h2>
          <p className="font-body text-body-md text-secondary-text text-pretty">
            You can update your profile details or permanently delete your account at
            any time from{' '}
            <Link
              to={ROUTES.ACCOUNT_SETTINGS}
              className="text-dark-rose hover:underline"
            >
              Account Settings
            </Link>
            .
          </p>
        </section>
      </article>
    </div>
  );
}

export default PrivacyPolicyPage;
