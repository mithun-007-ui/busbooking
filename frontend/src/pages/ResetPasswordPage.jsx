import { useState } from 'react';
import { Link } from 'react-router-dom';
import AuthHeader from '../components/common/AuthHeader';
import { ROUTES } from '../constants/routes';

function ResetPasswordPage() {
  const [password, setPassword] = useState('SakuraNew@2026');
  const [confirmPassword, setConfirmPassword] = useState('SakuraNew@2026');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [pwError, setPwError] = useState(false);
  const [confirmError, setConfirmError] = useState(false);
  const [isResetDone, setIsResetDone] = useState(false);

  function handleSubmit(event) {
    event.preventDefault();
    const isPwValid = password.length >= 8;
    const isConfirmValid = isPwValid && confirmPassword === password;

    setPwError(!isPwValid);
    setConfirmError(!isConfirmValid);

    if (!isPwValid || !isConfirmValid) return;
    setIsResetDone(true);
  }

  return (
    <div className="min-h-screen flex flex-col bg-background-pink text-main-text font-body">
      <AuthHeader linkTo={ROUTES.LOGIN} linkLabel="Back to Login" />

      <main className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md bg-surface rounded-lg border border-border-pink shadow-md p-6 sm:p-8 flex flex-col gap-6">
          <header className="text-center flex flex-col gap-1.5">
            <h1 className="font-headline text-headline-lg-mobile sm:text-headline-lg text-dark-rose">
              Reset Password
            </h1>
            <p className="font-body text-body-md text-secondary-text">
              Choose a new password for your NBS & KBS Travels account.
            </p>
          </header>

          <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-lg text-main-text">
                New Password
              </span>
              <div className="relative flex items-center">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={function (e) {
                    setPassword(e.target.value);
                  }}
                  placeholder="Minimum 8 characters"
                  required
                  className="w-full pr-11 px-3.5 py-2.5 rounded-DEFAULT bg-surface border border-border-pink text-body-md focus:border-dark-rose focus:ring-2 focus:ring-dark-rose/20"
                />
                <button
                  type="button"
                  onClick={function () {
                    setShowPassword(function (prev) {
                      return !prev;
                    });
                  }}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3 text-secondary-text hover:text-dark-rose"
                >
                  <span className="material-symbols-outlined text-title-md">
                    {showPassword ? 'visibility_off' : 'visibility'}
                  </span>
                </button>
              </div>
              {pwError && (
                <span role="alert" className="font-label text-label-sm text-error-red">
                  Password must be at least 8 characters.
                </span>
              )}
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-lg text-main-text">
                Confirm Password
              </span>
              <div className="relative flex items-center">
                <input
                  type={showConfirm ? 'text' : 'password'}
                  value={confirmPassword}
                  onChange={function (e) {
                    setConfirmPassword(e.target.value);
                  }}
                  placeholder="Re-enter new password"
                  required
                  className="w-full pr-11 px-3.5 py-2.5 rounded-DEFAULT bg-surface border border-border-pink text-body-md focus:border-dark-rose focus:ring-2 focus:ring-dark-rose/20"
                />
                <button
                  type="button"
                  onClick={function () {
                    setShowConfirm(function (prev) {
                      return !prev;
                    });
                  }}
                  aria-label={showConfirm ? 'Hide confirm password' : 'Show confirm password'}
                  className="absolute right-3 text-secondary-text hover:text-dark-rose"
                >
                  <span className="material-symbols-outlined text-title-md">
                    {showConfirm ? 'visibility_off' : 'visibility'}
                  </span>
                </button>
              </div>
              {confirmError && (
                <span role="alert" className="font-label text-label-sm text-error-red">
                  Passwords do not match.
                </span>
              )}
            </label>

            {isResetDone && (
              <div
                role="status"
                className="flex flex-col gap-3 px-4 py-3.5 rounded-DEFAULT bg-success-soft text-on-success-soft border border-success-green/30"
              >
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined">check_circle</span>
                  <span className="font-label text-label-lg">
                    Your password has been reset successfully!
                  </span>
                </div>
                <Link
                  to={ROUTES.LOGIN}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-DEFAULT bg-dark-rose text-on-dark-rose font-label text-label-lg hover:bg-deep-sakura hover:text-on-deep-sakura transition-colors"
                >
                  <span>Return to Login</span>
                  <span className="material-symbols-outlined text-title-md">
                    arrow_forward
                  </span>
                </Link>
              </div>
            )}

            {!isResetDone && (
              <button
                type="submit"
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-DEFAULT bg-sakura-btn text-on-sakura-btn font-label text-label-lg shadow-sm hover:bg-deep-sakura hover:text-on-deep-sakura transition-colors duration-state-change"
              >
                <span>Reset Password</span>
              </button>
            )}
          </form>
        </div>
      </main>
    </div>
  );
}

export default ResetPasswordPage;
