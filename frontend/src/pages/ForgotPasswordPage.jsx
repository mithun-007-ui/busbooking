import { useState } from 'react';
import { Link } from 'react-router-dom';
import AuthHeader from '../components/common/AuthHeader';
import { ROUTES } from '../constants/routes';

function ForgotPasswordPage() {
  const [email, setEmail] = useState('aarav.sharma@example.in');
  const [hasError, setHasError] = useState(false);
  const [isSent, setIsSent] = useState(false);

  function handleSubmit(event) {
    event.preventDefault();
    const isValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
    setHasError(!isValid);
    if (!isValid) return;
    setIsSent(true);
  }

  return (
    <div className="min-h-screen flex flex-col bg-background-pink text-main-text font-body">
      <AuthHeader linkTo={ROUTES.LOGIN} linkLabel="Back to Login" />

      <main className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md bg-surface rounded-lg border border-border-pink shadow-md p-6 sm:p-8 flex flex-col gap-6">
          <header className="text-center flex flex-col items-center gap-2">
            <span className="w-12 h-12 rounded-full bg-soft-pink text-on-soft-pink flex items-center justify-center">
              <span className="material-symbols-outlined text-headline-lg">
                lock_reset
              </span>
            </span>
            <h1 className="font-headline text-headline-lg-mobile sm:text-headline-lg text-dark-rose">
              Forgot Password
            </h1>
            <p className="font-body text-body-md text-secondary-text">
              Enter your registered email address and we will send you a password
              reset link.
            </p>
          </header>

          <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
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
                className="px-3.5 py-2.5 rounded-DEFAULT bg-surface border border-border-pink text-body-md focus:border-dark-rose focus:ring-2 focus:ring-dark-rose/20"
              />
              {hasError && (
                <span role="alert" className="font-label text-label-sm text-error-red">
                  Please enter a valid email address.
                </span>
              )}
            </label>

            {isSent && (
              <div
                role="status"
                className="flex flex-col gap-3 px-4 py-3.5 rounded-DEFAULT bg-success-soft text-on-success-soft border border-success-green/30"
              >
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined">mark_email_read</span>
                  <span className="font-label text-label-lg">
                    Reset link sent to your email!
                  </span>
                </div>
                <Link
                  to={ROUTES.RESET_PASSWORD}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-DEFAULT bg-dark-rose text-on-dark-rose font-label text-label-lg hover:bg-deep-sakura hover:text-on-deep-sakura transition-colors"
                >
                  <span>Open Reset Password Page</span>
                  <span className="material-symbols-outlined text-title-md">
                    arrow_forward
                  </span>
                </Link>
              </div>
            )}

            {!isSent && (
              <button
                type="submit"
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-DEFAULT bg-sakura-btn text-on-sakura-btn font-label text-label-lg shadow-sm hover:bg-deep-sakura hover:text-on-deep-sakura transition-colors duration-state-change"
              >
                <span>Send Reset Link</span>
              </button>
            )}
          </form>
        </div>
      </main>
    </div>
  );
}

export default ForgotPasswordPage;
