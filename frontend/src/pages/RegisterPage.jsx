import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ROUTES } from '../constants/routes';
import { useAuth } from '../context/AuthContext';

function RegisterPage() {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [mobileNumber, setMobileNumber] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');

  const { register } = useAuth();
  const navigate = useNavigate();

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitError('');

    const cleanName = fullName.trim();
    const cleanEmail = email.trim();
    const cleanMobile = mobileNumber.trim();
    const nextErrors = {};

    if (!cleanName) {
      nextErrors.fullName = 'Full name is required.';
    }

    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      nextErrors.email = 'Please enter a valid email address.';
    }

    if (!/^\d{10}$/.test(cleanMobile)) {
      nextErrors.mobileNumber = 'Mobile number must contain exactly 10 digits.';
    }

    if (!password || password.length < 8) {
      nextErrors.password = 'Password must contain at least 8 characters.';
    }

    if (confirmPassword !== password || !confirmPassword) {
      nextErrors.confirmPassword = 'Confirm password must match password.';
    }

    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    const result = await register({
      fullName: cleanName,
      email: cleanEmail,
      phone: cleanMobile,
      password: password,
    });

    if (!result.success) {
      setSubmitError(result.error);
      return;
    }

    navigate(ROUTES.HOME, { replace: true });
  }

  return (
    <div className="flex-1 bg-[#FBF5EF] text-[#222222] font-body flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-lg bg-white rounded-[12px] border border-[#E5E2DE] shadow-sm p-6 sm:p-8 flex flex-col gap-6">
        <header className="text-center flex flex-col gap-1.5">
          <h1 className="font-headline text-headline-lg-mobile sm:text-headline-lg text-[#222222]">
            Create Your Account
          </h1>
          <p className="font-body text-body-md text-[#68717E]">
            Sign up to book bus tickets and track your journeys.
          </p>
        </header>

        {submitError && (
          <div
            role="alert"
            className="px-4 py-3 rounded-[10px] bg-[#FEF2F2] text-[#991B1B] border border-[#FECACA] font-label text-label-sm"
          >
            {submitError}
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-lg text-[#222222]">
              Full Name
            </span>
            <input
              type="text"
              value={fullName}
              onChange={function (event) {
                setFullName(event.target.value);
              }}
              placeholder="Enter your full name"
              className="w-full px-3.5 py-2.5 rounded-[10px] bg-white border border-[#E5E2DE] text-body-md text-[#222222] focus:border-[#E65313]"
            />
            {errors.fullName && (
              <span role="alert" className="text-[12.5px] text-[#E40014] font-medium">
                {errors.fullName}
              </span>
            )}
          </label>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-lg text-[#222222]">
                Email Address
              </span>
              <input
                type="email"
                value={email}
                onChange={function (event) {
                  setEmail(event.target.value);
                }}
                placeholder="you@example.in"
                className="w-full px-3.5 py-2.5 rounded-[10px] bg-white border border-[#E5E2DE] text-body-md text-[#222222] focus:border-[#E65313]"
              />
              {errors.email && (
                <span role="alert" className="text-[12.5px] text-[#E40014] font-medium">
                  {errors.email}
                </span>
              )}
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-lg text-[#222222]">
                Mobile Number
              </span>
              <input
                type="tel"
                inputMode="numeric"
                maxLength={10}
                value={mobileNumber}
                onChange={function (event) {
                  setMobileNumber(event.target.value);
                }}
                placeholder="10-digit mobile number"
                className="w-full px-3.5 py-2.5 rounded-[10px] bg-white border border-[#E5E2DE] text-body-md text-[#222222] tabular-nums focus:border-[#E65313]"
              />
              {errors.mobileNumber && (
                <span role="alert" className="text-[12.5px] text-[#E40014] font-medium">
                  {errors.mobileNumber}
                </span>
              )}
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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
                  }}
                  placeholder="Min 8 characters"
                  className="w-full pl-3.5 pr-14 py-2.5 rounded-[10px] bg-white border border-[#E5E2DE] text-body-md text-[#222222] focus:border-[#E65313]"
                />
                <button
                  type="button"
                  onClick={function () {
                    setShowPassword(!showPassword);
                  }}
                  className="absolute right-3 text-[12px] font-semibold text-[#E65313] hover:underline"
                >
                  {showPassword ? 'Hide' : 'Show'}
                </button>
              </div>
              {errors.password && (
                <span role="alert" className="text-[12.5px] text-[#E40014] font-medium">
                  {errors.password}
                </span>
              )}
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-lg text-[#222222]">
                Confirm Password
              </span>
              <div className="relative flex items-center">
                <input
                  type={showConfirmPassword ? 'text' : 'password'}
                  value={confirmPassword}
                  onChange={function (event) {
                    setConfirmPassword(event.target.value);
                  }}
                  placeholder="Re-enter password"
                  className="w-full pl-3.5 pr-14 py-2.5 rounded-[10px] bg-white border border-[#E5E2DE] text-body-md text-[#222222] focus:border-[#E65313]"
                />
                <button
                  type="button"
                  onClick={function () {
                    setShowConfirmPassword(!showConfirmPassword);
                  }}
                  className="absolute right-3 text-[12px] font-semibold text-[#E65313] hover:underline"
                >
                  {showConfirmPassword ? 'Hide' : 'Show'}
                </button>
              </div>
              {errors.confirmPassword && (
                <span role="alert" className="text-[12.5px] text-[#E40014] font-medium">
                  {errors.confirmPassword}
                </span>
              )}
            </label>
          </div>

          <button
            type="submit"
            className="w-full py-3 rounded-[10px] bg-[#E65313] text-white font-label text-label-lg shadow-sm hover:bg-[#D94A0D] transition-all duration-200 mt-2"
          >
            Create Account
          </button>
        </form>

        <p className="text-center font-body text-body-md text-[#68717E]">
          Already have an account?{' '}
          <Link
            to={ROUTES.LOGIN}
            className="font-semibold text-[#E65313] hover:underline"
          >
            Login
          </Link>
        </p>

        {/* <p className="text-center text-[12px] text-[#68717E] pt-3 border-t border-[#E5E2DE]">
          Demo Prototype: Accounts are saved in browser localStorage for frontend
          demonstration only.
        </p> */}
      </div>
    </div>
  );
}

export default RegisterPage;
