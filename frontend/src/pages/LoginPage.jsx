import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ROUTES } from '../constants/routes';
import { useAuth } from '../context/AuthContext';

const REMEMBER_EMAIL_KEY = 'sakura_remembered_email';

function LoginPage() {
  const [email, setEmail] = useState(function () {
    return window.localStorage.getItem(REMEMBER_EMAIL_KEY) || '';
  });
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);

  const [emailError, setEmailError] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [loginError, setLoginError] = useState('');

  const { login } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const redirectTarget =
    (location.state && location.state.from) || ROUTES.HOME;
  const sessionMessage =
    (location.state && location.state.sessionMessage) || '';

  async function handleSubmit(event) {
    event.preventDefault();
    setEmailError('');
    setPasswordError('');
    setLoginError('');

    const cleanEmail = email.trim();
    let isValid = true;

    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setEmailError('Please enter a valid email address.');
      isValid = false;
    }

    if (!password || password.trim() === '') {
      setPasswordError('Please enter your password.');
      isValid = false;
    }

    if (!isValid) {
      return;
    }

    const result = await login(cleanEmail, password);

    if (!result.success) {
      setLoginError(result.error);
      return;
    }

    // Save or clear remembered email in localStorage
    if (rememberMe) {
      window.localStorage.setItem(REMEMBER_EMAIL_KEY, cleanEmail);
    } else {
      window.localStorage.removeItem(REMEMBER_EMAIL_KEY);
    }

    navigate(redirectTarget, { replace: true });
  }

  return (
    <div className="flex-1 bg-[#FBF5EF] text-[#222222] font-body flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md bg-white rounded-[12px] border border-[#E5E2DE] shadow-sm p-6 sm:p-8 flex flex-col gap-6">
        <header className="text-center flex flex-col gap-1.5">
          <h1 className="font-headline text-headline-lg-mobile sm:text-headline-lg text-[#222222]">
            Login to NBS & KBS Travels
          </h1>
          <p className="font-body text-body-md text-[#68717E]">
            Sign in to manage your bookings and profile.
          </p>
        </header>

        {sessionMessage && (
          <div
            role="alert"
            className="px-4 py-3 rounded-[10px] bg-[#FFFBEB] text-[#92400E] border border-[#FDE68A] font-label text-label-sm"
          >
            {sessionMessage}
          </div>
        )}

        {loginError && (
          <div
            role="alert"
            className="px-4 py-3 rounded-[10px] bg-[#FEF2F2] text-[#991B1B] border border-[#FECACA] font-label text-label-sm"
          >
            {loginError}
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-lg text-[#222222]">
              Email Address
            </span>
            <input
              type="email"
              value={email}
              onChange={function (event) {
                setEmail(event.target.value);
                setEmailError('');
                setLoginError('');
              }}
              placeholder="you@example.in"
              className="w-full px-3.5 py-2.5 rounded-[10px] bg-white border border-[#E5E2DE] text-body-md text-[#222222] focus:border-[#E65313]"
            />
            {emailError && (
              <span role="alert" className="text-[12.5px] text-[#E40014] font-medium">
                {emailError}
              </span>
            )}
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-lg text-[#222222]">
              Password
            </span>
            <div className="relative flex items-center">
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={function (event) {
                  setPassword(event.target.value);
                  setPasswordError('');
                  setLoginError('');
                }}
                placeholder="Enter your password"
                className="w-full pl-3.5 pr-16 py-2.5 rounded-[10px] bg-white border border-[#E5E2DE] text-body-md text-[#222222] focus:border-[#E65313]"
              />
              <button
                type="button"
                onClick={function () {
                  setShowPassword(!showPassword);
                }}
                className="absolute right-3 text-[12.5px] font-semibold text-[#E65313] hover:underline"
              >
                {showPassword ? 'Hide' : 'Show'}
              </button>
            </div>
            {passwordError && (
              <span role="alert" className="text-[12.5px] text-[#E40014] font-medium">
                {passwordError}
              </span>
            )}
          </label>

          <div className="flex items-center justify-between gap-2">
            <label className="flex items-center gap-2 text-body-md text-[#222222] cursor-pointer">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={function (event) {
                  setRememberMe(event.target.checked);
                }}
                className="w-4 h-4 rounded accent-[#E65313]"
              />
              <span>Remember Me</span>
            </label>

            <Link
              to={ROUTES.FORGOT_PASSWORD}
              className="font-label text-label-sm text-[#E65313] hover:underline"
            >
              Forgot Password?
            </Link>
          </div>

          <button
            type="submit"
            className="w-full py-3 rounded-[10px] bg-[#E65313] text-white font-label text-label-lg shadow-sm hover:bg-[#D94A0D] transition-all duration-200"
          >
            Login
          </button>
        </form>

        <p className="text-center font-body text-body-md text-[#68717E]">
          New to NBS & KBS Travels?{' '}
          <Link
            to={ROUTES.REGISTER}
            className="font-semibold text-[#E65313] hover:underline"
          >
            Create Account
          </Link>
        </p>

        {/* <p className="text-center text-[12px] text-[#68717E] pt-3 border-t border-[#E5E2DE]">
          Demo Prototype: Authentication uses browser localStorage for frontend
          demonstration only.
        </p> */}
      </div>
    </div>
  );
}

export default LoginPage;
