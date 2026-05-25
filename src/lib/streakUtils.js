import { getTodayString } from '@/context/PlannerContext';

/**
 * Check if a habit is complete for a given day
 * @param {*} dayLogVal - The logged value for the day
 * @param {string} type - 'boolean' or 'numeric'
 * @param {number} target - Target value for numeric habits
 * @returns {boolean}
 */
export const isHabitComplete = (dayLogVal, type, target = 1) => {
  if (type === 'boolean') {
    return dayLogVal === true;
  }
  return Number(dayLogVal) >= target;
};

/**
 * Calculate consecutive days of streak going backwards from today
 * Used for both habit streaks and daily consistency streaks
 * @param {Function} isCompleteCheck - Function that checks if day is complete
 * @param {number} maxDaysBack - Maximum days to look back
 * @returns {number} - Current streak count
 */
export const calculateCurrentStreak = (isCompleteCheck, maxDaysBack = 365) => {
  let currentStreak = 0;
  let dateIndex = 0;
  let checking = true;

  // Check today first
  const todayIsComplete = isCompleteCheck(getTodayString(0));
  const yesterdayIsComplete = isCompleteCheck(getTodayString(-1));

  // If both today and yesterday are incomplete, streak is 0
  if (!todayIsComplete && !yesterdayIsComplete) {
    return 0;
  }

  // Count backwards
  while (checking && dateIndex < maxDaysBack) {
    const dStr = getTodayString(-dateIndex);
    const isComplete = isCompleteCheck(dStr);

    // Allow today to be incomplete if day is still active (skip today check on first iteration)
    if (dateIndex === 0 && !isComplete) {
      dateIndex++;
      continue;
    }

    if (isComplete) {
      currentStreak++;
      dateIndex++;
    } else {
      checking = false;
    }
  }

  return currentStreak;
};

/**
 * Calculate longest streak and current streak for a habit
 * @param {Object} logs - All logs from context
 * @param {string} habitId - ID of the habit
 * @param {string} type - 'boolean' or 'numeric'
 * @param {number} target - Target value for numeric habits
 * @returns {Object} - { streak, longestStreak }
 */
export const calculateHabitStreaks = (logs, habitId, type, target = 1) => {
  let longestStreak = 0;
  let currentRun = 0;

  // Sort dates chronologically to find longest streak
  const sortedDates = Object.keys(logs).sort();

  sortedDates.forEach((dateStr) => {
    const dayLogVal = logs[dateStr]?.habits?.[habitId];
    const isComplete = isHabitComplete(dayLogVal, type, target);

    if (isComplete) {
      currentRun++;
      longestStreak = Math.max(longestStreak, currentRun);
    } else {
      if (logs[dateStr]?.habits && dayLogVal !== undefined) {
        currentRun = 0;
      }
    }
  });

  // Calculate current active streak
  const currentStreak = calculateCurrentStreak(
    (dateStr) => {
      const val = logs[dateStr]?.habits?.[habitId];
      return isHabitComplete(val, type, target);
    }
  );

  return {
    streak: currentStreak,
    longestStreak: Math.max(longestStreak, currentStreak)
  };
};

/**
 * Calculate daily consistency streak (consecutive days with score >= threshold)
 * @param {Object} logs - All logs from context
 * @param {number} scoreThreshold - Minimum score to count as complete day
 * @returns {number} - Current daily streak
 */
export const calculateDailyStreak = (logs, scoreThreshold = 50) => {
  const todayScore = logs[getTodayString()]?.score || 0;
  const yesterdayScore = logs[getTodayString(-1)]?.score || 0;

  // If both today and yesterday are below threshold, no streak
  if (todayScore < scoreThreshold && yesterdayScore < scoreThreshold) {
    return 0;
  }

  // Calculate streak
  return calculateCurrentStreak((dateStr) => {
    const dayLog = logs[dateStr];
    return dayLog && dayLog.score >= scoreThreshold;
  });
};
