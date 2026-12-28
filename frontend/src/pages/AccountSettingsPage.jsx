import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ROUTES } from '../constants/routes';
import { useAuth } from '../context/AuthContext';

function AccountSettingsPage() {
  const { currentUser, updateProfile, deleteAccount } = useAuth();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState(
    (currentUser && currentUser.fullName) || 'Aarav Sharma'
  );
  const [email, setEmail] = useState(
    (currentUser && currentUser.email) || 'aarav.sharma@gmail.com'
  );
  const [phone, setPhone] = useState(
    (currentUser && currentUser.phone) || '9876543210'
  );
  const [personalSaved, setPersonalSaved] = useState(false);

  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteMessage, setDeleteMessage] = useState('');

  async function handleSavePersonal(event) {
    event.preventDefault();
    setPersonalSaved(false);
    const result = await updateProfile({
      fullName: fullName.trim(),
      email: email.trim(),
      phone: phone.trim(),
    });
    if (result.success) {
      setPersonalSaved(true);
    }
  }

  async function handleConfirmDelete() {
    setIsDeleting(true);
    setTimeout(async function () {
      await deleteAccount();
      setIsDeleting(false);
      setIsDeleteModalOpen(false);
      setDeleteMessage(
        'Your NBS & KBS Travels account has been deleted. Redirecting to home...'
      );
      setTimeout(function () {
        navigate(ROUTES.HOME, { replace: true });
      }, 900);
    }, 600);
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Personal Information Settings */}
      <form
        onSubmit={handleSavePersonal}
        noValidate
        className="bg-surface rounded-lg border border-border-pink shadow-sm p-6 flex flex-col gap-5"
      >
        <header className="pb-3 border-b border-border-pink">
          <h1 className="font-headline text-headline-md text-dark-rose">
            Personal Information
          </h1>
          <p className="font-body text-body-md text-secondary-text">
            Update your name, email address, and mobile number.
          </p>
        </header>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-lg text-main-text">
              Full Name
            </span>
            <input
              type="text"
              value={fullName}
              onChange={function (e) {
                setFullName(e.target.value);
              }}
              className="px-3.5 py-2.5 rounded-DEFAULT border border-border-pink bg-surface text-body-md focus:border-dark-rose focus:ring-2 focus:ring-dark-rose/20"
            />
          </label>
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
              className="px-3.5 py-2.5 rounded-DEFAULT border border-border-pink bg-surface text-body-md focus:border-dark-rose focus:ring-2 focus:ring-dark-rose/20"
            />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-lg text-main-text">
              Mobile Number
            </span>
            <input
              type="tel"
              value={phone}
              onChange={function (e) {
                setPhone(e.target.value);
              }}
              className="px-3.5 py-2.5 rounded-DEFAULT border border-border-pink bg-surface text-body-md tabular-nums focus:border-dark-rose focus:ring-2 focus:ring-dark-rose/20"
            />
          </label>
        </div>

        {personalSaved && (
          <div
            role="status"
            className="flex items-center gap-2 px-4 py-2.5 rounded-DEFAULT bg-success-soft text-on-success-soft font-label text-label-lg"
          >
            <span className="material-symbols-outlined">check_circle</span>
            <span>Personal information saved.</span>
          </div>
        )}

        <div className="flex justify-end">
          <button
            type="submit"
            className="px-5 py-2.5 rounded-DEFAULT bg-sakura-btn text-on-sakura-btn font-label text-label-lg hover:bg-deep-sakura hover:text-on-deep-sakura transition-colors"
          >
            Save Information
          </button>
        </div>
      </form>

      {/* Danger Zone */}
      <section className="bg-surface rounded-lg border border-error-red/40 shadow-sm p-6 flex flex-col gap-4">
        <header className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-headline text-headline-md text-error-red">
              Delete My Account
            </h2>
            <p className="font-body text-body-md text-secondary-text mt-1">
              Permanently remove your NBS & KBS Travels profile, saved travelers, and
              booking history.
            </p>
          </div>
          <button
            type="button"
            onClick={function () {
              setIsDeleteModalOpen(true);
            }}
            className="px-5 py-2.5 rounded-DEFAULT bg-error-red text-on-error-red font-label text-label-lg hover:opacity-90"
          >
            Delete My Account
          </button>
        </header>

        {deleteMessage && (
          <div
            role="status"
            className="px-4 py-3 rounded-DEFAULT bg-error-soft text-on-error-soft font-label text-label-lg"
          >
            {deleteMessage}
          </div>
        )}
      </section>

      {/* Delete Account Confirmation Modal */}
      {isDeleteModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-main-text/50"
          role="alertdialog"
          aria-modal="true"
          aria-labelledby="delete-modal-title"
          onClick={function () {
            if (!isDeleting) setIsDeleteModalOpen(false);
          }}
        >
          <div
            className="rounded-xl bg-surface text-main-text border border-border-pink shadow-xl p-6 max-w-md w-full"
            onClick={function (e) {
              e.stopPropagation();
            }}
          >
            <header className="flex items-center gap-3 mb-3">
              <span className="w-10 h-10 rounded-full bg-error-soft text-error-red flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined">warning</span>
              </span>
              <h2
                id="delete-modal-title"
                className="font-headline text-headline-md text-dark-rose"
              >
                Delete Account
              </h2>
            </header>

            <p className="font-body text-body-md text-main-text mb-5">
              Are you sure you want to permanently delete your NBS & KBS Travels account?
              This action cannot be undone.
            </p>

            {isDeleting && (
              <div className="flex items-center gap-2.5 px-3 py-2.5 mb-4 rounded-DEFAULT bg-error-soft text-on-error-soft">
                <span className="material-symbols-outlined animate-spin">
                  progress_activity
                </span>
                <span className="font-label text-label-lg">
                  Deleting account...
                </span>
              </div>
            )}

            <footer className="flex items-center justify-end gap-3">
              <button
                type="button"
                disabled={isDeleting}
                onClick={function () {
                  setIsDeleteModalOpen(false);
                }}
                className="px-4 py-2 rounded-DEFAULT border border-border-pink bg-surface text-dark-rose font-label text-label-lg hover:bg-background-pink"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isDeleting}
                onClick={handleConfirmDelete}
                className="px-5 py-2 rounded-DEFAULT bg-error-red text-on-error-red font-label text-label-lg hover:opacity-90"
              >
                Delete
              </button>
            </footer>
          </div>
        </div>
      )}
    </div>
  );
}

export default AccountSettingsPage;
