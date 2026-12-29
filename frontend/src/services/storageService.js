export const STORAGE_KEYS = {
  STOPS: 'sakura_stops',
  SCHEDULES: 'sakura_schedules',
  BOOKINGS: 'sakura_bookings',
  USERS: 'sakura_users_list',
  CURRENT_USER: 'sakura_current_user',
  BOOKING_DRAFT: 'sakura_booking_draft',
  NOTIFICATIONS: 'sakura_notifications',
  SEARCH_PREF: 'sakura_search',
};

export function loadFromStorage(key, fallbackValue) {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) {
      return fallbackValue;
    }
    return JSON.parse(raw);
  } catch {
    return fallbackValue;
  }
}

export function saveToStorage(key, value) { // it is used to store the values
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // it ignores quota is full
  }
}

export function removeFromStorage(key) { // it will remove the the stored data from the data
  try {
    window.localStorage.removeItem(key);
  } catch {
    // Ignore storage removal errors
  }
}

