import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ROUTES, getBookingDetailsPath } from '../constants/routes';
import { useData } from '../context/DataContext';

const CATEGORY_TABS = ['All', 'Booking', 'Trip Alert', 'Refund', 'Promo'];

function getIconConfig(category) {
  if (category === 'Booking') {
    return { icon: 'check_circle', cls: 'bg-success-soft text-on-success-soft' };
  }
  if (category === 'Refund') {
    return { icon: 'currency_rupee', cls: 'bg-warning-soft text-on-warning-soft' };
  }
  if (category === 'Promo') {
    return { icon: 'local_offer', cls: 'bg-soft-pink text-dark-rose' };
  }
  return { icon: 'directions_bus', cls: 'bg-soft-pink text-dark-rose' };
}

function NotificationsPage() {
  const { notifications, markNotificationRead, markAllNotificationsRead } =
    useData();
  const [activeCategory, setActiveCategory] = useState('All');
  const [previewEmpty, setPreviewEmpty] = useState(false);

  const unreadCount = notifications.filter(function (n) {
    return !n.isRead;
  }).length;

  const filtered = previewEmpty
    ? []
    : notifications.filter(function (n) {
        return activeCategory === 'All' || n.category === activeCategory;
      });

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div className="bg-surface rounded-xl border border-border-pink shadow-sm p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="font-headline text-headline-lg-mobile sm:text-headline-lg text-dark-rose">
              Notifications
            </h1>
            <span className="px-3 py-1 rounded-full bg-soft-pink text-on-soft-pink font-label text-label-sm">
              {unreadCount} Unread
            </span>
          </div>
          <p className="font-body text-body-md text-secondary-text mt-1">
            Booking confirmations, journey reminders, cancellation updates, and refund
            alerts.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={markAllNotificationsRead}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-DEFAULT bg-sakura-btn text-on-sakura-btn font-label text-label-lg hover:bg-deep-sakura hover:text-on-deep-sakura transition-colors"
          >
            <span className="material-symbols-outlined text-title-md">done_all</span>
            <span>Mark All as Read</span>
          </button>
          <button
            type="button"
            onClick={function () {
              setPreviewEmpty(function (prev) {
                return !prev;
              });
            }}
            className="px-3.5 py-2 rounded-DEFAULT border border-border-pink bg-background-pink font-label text-label-sm text-secondary-text hover:text-dark-rose"
          >
            {previewEmpty ? 'Show All' : 'Preview Empty'}
          </button>
        </div>
      </div>

      {/* Category Filter Tabs */}
      <div className="flex flex-wrap items-center gap-2">
        {CATEGORY_TABS.map(function (cat) {
          const isActive = activeCategory === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={function () {
                setPreviewEmpty(false);
                setActiveCategory(cat);
              }}
              className={
                isActive
                  ? 'px-4 py-2 rounded-DEFAULT bg-sakura-btn text-on-sakura-btn font-label text-label-lg'
                  : 'px-4 py-2 rounded-DEFAULT bg-surface text-main-text border border-border-pink font-label text-label-lg'
              }
            >
              {cat}
            </button>
          );
        })}
      </div>

      {filtered.length === 0 ? (
        <div className="bg-surface rounded-xl border border-border-pink p-10 text-center flex flex-col items-center gap-3">
          <span className="w-12 h-12 rounded-full bg-soft-pink text-on-soft-pink flex items-center justify-center">
            <span className="material-symbols-outlined">notifications_off</span>
          </span>
          <h2 className="font-headline text-headline-md text-dark-rose">
            You&apos;re All Caught Up!
          </h2>
          <p className="font-body text-body-md text-secondary-text max-w-md">
            No notifications in this category right now. New booking updates and trip
            reminders will appear here.
          </p>
          {previewEmpty && (
            <button
              type="button"
              onClick={function () {
                setPreviewEmpty(false);
              }}
              className="px-5 py-2.5 rounded-DEFAULT bg-sakura-btn text-on-sakura-btn font-label text-label-lg hover:bg-deep-sakura hover:text-on-deep-sakura"
            >
              Restore Notifications
            </button>
          )}
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {filtered.map(function (item) {
            const iconCfg = getIconConfig(item.category);
            const targetLink =
              item.category === 'Refund'
                ? ROUTES.REFUND_STATUS
                : item.relatedBookingId
                ? getBookingDetailsPath(item.relatedBookingId)
                : ROUTES.SEARCH;

            return (
              <article
                key={item.id}
                className={
                  !item.isRead
                    ? 'bg-soft-pink/40 rounded-xl border border-sakura-btn/50 shadow-sm p-5 flex flex-col sm:flex-row sm:items-start justify-between gap-4'
                    : 'bg-surface rounded-xl border border-border-pink shadow-sm p-5 flex flex-col sm:flex-row sm:items-start justify-between gap-4'
                }
              >
                <div className="flex items-start gap-4 min-w-0 flex-1">
                  <span
                    className={`w-10 h-10 rounded-full ${iconCfg.cls} flex items-center justify-center shrink-0 mt-0.5`}
                  >
                    <span className="material-symbols-outlined">{iconCfg.icon}</span>
                  </span>
                  <div className="flex flex-col gap-1 min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2 min-w-0">
                      {!item.isRead && (
                        <span
                          className="w-2.5 h-2.5 rounded-full bg-sakura-btn shrink-0"
                          aria-label="Unread"
                        />
                      )}
                      <h2 className="font-title text-title-md text-dark-rose min-w-0">
                        {item.title}
                      </h2>
                      <span className="font-label text-label-sm text-secondary-text shrink-0">
                        {item.timeAgo}
                      </span>
                    </div>
                    <p className="font-body text-body-md text-main-text">
                      {item.message}
                    </p>
                    <div className="flex flex-wrap items-center gap-4 pt-1">
                      <Link
                        to={targetLink}
                        className="font-label text-label-lg text-dark-rose hover:underline"
                      >
                        {item.category === 'Refund'
                          ? 'Track Refund →'
                          : item.relatedBookingId
                          ? 'View Booking Details →'
                          : 'Explore Routes →'}
                      </Link>
                      {!item.isRead ? (
                        <button
                          type="button"
                          onClick={function () {
                            markNotificationRead(item.id);
                          }}
                          className="font-label text-label-sm text-secondary-text hover:text-dark-rose underline"
                        >
                          Mark as read
                        </button>
                      ) : (
                        <span className="font-label text-label-sm text-secondary-text">
                          Read
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default NotificationsPage;
