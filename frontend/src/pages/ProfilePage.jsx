import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ROUTES } from '../constants/routes';
import { useAuth } from '../context/AuthContext';

function ProfilePage() {
  const { currentUser, isAuthenticated, updateProfile } = useAuth();

  const [isEditing, setIsEditing] = useState(false);
  const [fullName, setFullName] = useState(
    (currentUser && currentUser.fullName) || ''
  );
  const [mobileNumber, setMobileNumber] = useState(
    (currentUser && currentUser.phone) || ''
  );
  const [errors, setErrors] = useState({});
  const [successMessage, setSuccessMessage] = useState('');

  if (!isAuthenticated || !currentUser) {
    return (
      <div className="flex-1 bg-[#FBF5EF] flex items-center justify-center p-6">
        <div className="bg-white rounded-[12px] border border-[#E5E2DE] shadow-sm p-8 max-w-md w-full text-center flex flex-col gap-4">
          <h1 className="font-headline text-headline-md text-[#222222]">
            Please Login First
          </h1>
          <p className="font-body text-body-md text-[#68717E]">
            Sign in to view and update your NBS & KBS Travels profile.
          </p>
          <div className="flex items-center justify-center gap-3">
            <Link
              to={ROUTES.LOGIN}
              className="px-5 py-2.5 rounded-[10px] bg-[#E65313] text-white font-label text-label-lg hover:bg-[#D94A0D] transition-colors"
            >
              Login
            </Link>
            <Link
              to={ROUTES.REGISTER}
              className="px-5 py-2.5 rounded-[10px] border border-[#E5E2DE] bg-white text-[#222222] font-label text-label-lg hover:border-[#E65313] transition-colors"
            >
              Sign Up
            </Link>
          </div>
        </div>
      </div>
    );
  }

  function handleStartEdit() {
    setFullName(currentUser.fullName || '');
    setMobileNumber(currentUser.phone || '');
    setErrors({});
    setSuccessMessage('');
    setIsEditing(true);
  }

  async function handleSaveProfile(event) {
    event.preventDefault();
    setSuccessMessage('');

    const cleanName = fullName.trim();
    const cleanMobile = mobileNumber.trim();
    const nextErrors = {};

    if (!cleanName) {
      nextErrors.fullName = 'Full name cannot be empty.';
    }

    if (!/^\d{10}$/.test(cleanMobile)) {
      nextErrors.mobileNumber = 'Mobile number must contain exactly 10 digits.';
    }

    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    const result = await updateProfile({
      fullName: cleanName,
      phone: cleanMobile,
    });

    if (result.success) {
      setIsEditing(false);
      setSuccessMessage('Profile updated and saved in localStorage.');
    }
  }

  return (
    <div className="flex-1 bg-[#FBF5EF] text-[#222222] font-body">
      <div className="max-w-3xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10 flex flex-col gap-6">
        <section className="bg-white rounded-[12px] border border-[#E5E2DE] shadow-sm p-6 sm:p-8 flex flex-col gap-6">
          <header className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#E5E2DE]">
            <div>
              <h1 className="font-headline text-headline-lg-mobile sm:text-headline-lg text-[#222222]">
                My Profile
              </h1>
              <p className="font-body text-body-md text-[#68717E] mt-1">
                Manage your NBS & KBS Travels account details.
              </p>
            </div>

            {!isEditing && (
              <button
                type="button"
                onClick={handleStartEdit}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-[10px] bg-[#E65313] text-white font-label text-label-sm hover:bg-[#D94A0D] transition-colors"
              >
                <span className="material-symbols-outlined text-[18px]">edit</span>
                <span>Edit Profile</span>
              </button>
            )}
          </header>

          {successMessage && (
            <div
              role="status"
              className="px-4 py-3 rounded-[10px] bg-[#F0FDF4] text-[#166534] border border-[#BBF7D0] font-label text-label-sm"
            >
              {successMessage}
            </div>
          )}

          {!isEditing ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-4 rounded-[10px] bg-[#FBF5EF] border border-[#E5E2DE]">
                <span className="block font-label text-label-sm text-[#68717E]">
                  Full Name
                </span>
                <p className="font-title text-title-md text-[#222222] mt-1">
                  {currentUser.fullName}
                </p>
              </div>

              <div className="p-4 rounded-[10px] bg-[#FBF5EF] border border-[#E5E2DE]">
                <span className="block font-label text-label-sm text-[#68717E]">
                  Email Address
                </span>
                <p className="font-title text-title-md text-[#222222] mt-1 break-all">
                  {currentUser.email}
                </p>
              </div>

              <div className="p-4 rounded-[10px] bg-[#FBF5EF] border border-[#E5E2DE]">
                <span className="block font-label text-label-sm text-[#68717E]">
                  Mobile Number
                </span>
                <p className="font-title text-title-md text-[#222222] mt-1 tabular-nums">
                  {currentUser.phone || 'Not added'}
                </p>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSaveProfile} noValidate className="flex flex-col gap-4">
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
                  className="px-3.5 py-2.5 rounded-[10px] border border-[#E5E2DE] bg-white text-body-md text-[#222222] focus:border-[#E65313]"
                />
                {errors.fullName && (
                  <span role="alert" className="text-[12.5px] text-[#E40014] font-medium">
                    {errors.fullName}
                  </span>
                )}
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-lg text-[#222222]">
                  Email Address
                </span>
                <input
                  type="email"
                  value={currentUser.email}
                  disabled
                  className="px-3.5 py-2.5 rounded-[10px] border border-[#E5E2DE] bg-[#FBF5EF] text-body-md text-[#68717E] cursor-not-allowed"
                />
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
                  className="px-3.5 py-2.5 rounded-[10px] border border-[#E5E2DE] bg-white text-body-md text-[#222222] tabular-nums focus:border-[#E65313]"
                />
                {errors.mobileNumber && (
                  <span role="alert" className="text-[12.5px] text-[#E40014] font-medium">
                    {errors.mobileNumber}
                  </span>
                )}
              </label>

              <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={function () {
                    setIsEditing(false);
                    setErrors({});
                  }}
                  className="px-4 py-2 rounded-[10px] border border-[#E5E2DE] bg-white text-[#222222] font-label text-label-sm hover:border-[#E65313] transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-[10px] bg-[#E65313] text-white font-label text-label-sm hover:bg-[#D94A0D] transition-colors"
                >
                  Save Changes
                </button>
              </div>
            </form>
          )}
        </section>
      </div>
    </div>
  );
}

export default ProfilePage;
