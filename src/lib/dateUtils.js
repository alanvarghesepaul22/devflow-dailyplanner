import { getTodayString } from '@/context/PlannerContext';

/**
 * Format today's date as a full readable string
 * e.g., "Monday, May 25, 2026"
 */
export const formatTodayFull = () => {
  return new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });
};

/**
 * Get a date string for a specific date
 * @param {Date} date - Date object
 * @returns {string} - YYYY-MM-DD format
 */
export const getDateString = (date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

/**
 * Get last N days including today
 * @param {number} days - Number of days to retrieve
 * @returns {Array} - Array of objects with dateStr, dayName, formattedDate, label
 */
export const getLastNDays = (days = 7) => {
  const result = [];
  for (let i = days - 1; i >= 0; i--) {
    const dateStr = getTodayString(-i);
    const date = new Date();
    date.setDate(date.getDate() - i);
    
    const dayName = date.toLocaleDateString('en-US', { weekday: 'short' });
    const formattedDate = date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric'
    });
    const label = date.toLocaleDateString('en-US', { weekday: 'short' }).charAt(0);
    
    result.push({
      dateStr,
      dayName,
      formattedDate,
      label,
      date
    });
  }
  return result;
};

/**
 * Get a human-readable day from dateStr
 * @param {string} dateStr - Date in YYYY-MM-DD format
 * @returns {string} - e.g., "May 25"
 */
export const formatDateShort = (dateStr) => {
  const [year, month, day] = dateStr.split('-');
  const date = new Date(year, month - 1, day);
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric'
  });
};

/**
 * Get dynamic greeting based on current hour
 * @returns {string} - e.g., "Good morning, Dev"
 */
export const getDynamicGreeting = () => {
  const hours = new Date().getHours();
  if (hours < 12) return 'Good morning, Dev';
  if (hours < 18) return 'Good afternoon, Dev';
  return 'Good evening, Dev';
};

/**
 * Check if a date string is today
 * @param {string} dateStr - Date in YYYY-MM-DD format
 * @returns {boolean}
 */
export const isToday = (dateStr) => {
  return dateStr === getTodayString();
};

/**
 * Check if a date string is yesterday
 * @param {string} dateStr - Date in YYYY-MM-DD format
 * @returns {boolean}
 */
export const isYesterday = (dateStr) => {
  return dateStr === getTodayString(-1);
};
