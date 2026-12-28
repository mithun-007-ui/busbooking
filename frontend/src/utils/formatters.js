/**
 * Formats a numeric amount in Indian Rupees (INR).
 */
export function formatCurrency(amount) {
  if (typeof amount !== 'number' || Number.isNaN(amount)) {
    return '₹0';
  }

  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

/**
 * Formats an ISO date string (YYYY-MM-DD) into a readable display string.
 */
export function formatDate(dateString) {
  if (!dateString) {
    return '';
  }

  const parsedDate = new Date(dateString);
  if (Number.isNaN(parsedDate.getTime())) {
    return dateString;
  }

  return parsedDate.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

/**
 * Returns today's local date formatted as YYYY-MM-DD for date inputs.
 */
export function getTodayDateString() {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, '0');
  const day = String(today.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Converts a 24-hour time string ("21:30") into 12-hour format ("09:30 PM").
 */
export function formatTime12Hour(time24) {
  if (!time24 || !time24.includes(':')) {
    return time24 || '';
  }

  const parts = time24.split(':');
  const hours = Number(parts[0]);
  const minutes = parts[1];

  if (Number.isNaN(hours)) {
    return time24;
  }

  let period = 'AM';
  if (hours >= 12) {
    period = 'PM';
  }

  let displayHour = hours % 12;
  if (displayHour === 0) {
    displayHour = 12;
  }

  return `${String(displayHour).padStart(2, '0')}:${minutes} ${period}`;
}

/**
 * Converts a duration text like "7h 30m" into total minutes for sorting.
 */
export function parseDurationMinutes(durationText) {
  if (!durationText) {
    return 0;
  }

  const parts = durationText.toLowerCase().split(' ');
  let hours = 0;
  let minutes = 0;

  parts.forEach(function (part) {
    if (part.includes('h')) {
      hours = Number(part.replace('h', '')) || 0;
    } else if (part.includes('m')) {
      minutes = Number(part.replace('m', '')) || 0;
    }
  });

  return hours * 60 + minutes;
}

/**
 * Categorizes a 24-hour departure time ("HH:MM") into a time-of-day group.
 */
export function getDeparturePeriod(time24) {
  const timeText = time24 || '00:00';
  const hour = Number(timeText.split(':')[0]);

  if (hour >= 5 && hour < 12) {
    return 'morning';
  }
  if (hour >= 12 && hour < 17) {
    return 'afternoon';
  }
  if (hour >= 17 && hour < 21) {
    return 'evening';
  }
  return 'night';
}

/**
 * Simple email validation helper used across login, registration, and booking forms.
 */
export function isValidEmail(emailText) {
  const cleanEmail = (emailText || '').trim();
  if (!cleanEmail) {
    return false;
  }
  if (!cleanEmail.includes('@') || !cleanEmail.includes('.')) {
    return false;
  }
  return true;
}

/**
 * Simple 10-digit phone number validation helper.
 */
export function isValidPhone(phoneText) {
  const cleanPhone = (phoneText || '').trim();
  if (cleanPhone.length !== 10) {
    return false;
  }
  return /^\d{10}$/.test(cleanPhone);
}
