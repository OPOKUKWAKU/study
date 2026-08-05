// Computes current and longest streak (in days) for a set of sessions belonging to one habit.
// A "day" counts toward the streak if at least one session was logged on that date.

function toDateKey(dateStr) {
  return new Date(dateStr).toISOString().slice(0, 10);
}

export function calculateStreaks(sessions) {
  if (!sessions || sessions.length === 0) {
    return { current: 0, longest: 0 };
  }

  const uniqueDays = [...new Set(sessions.map((s) => toDateKey(s.date)))].sort();

  let longest = 1;
  let run = 1;
  for (let i = 1; i < uniqueDays.length; i++) {
    const prev = new Date(uniqueDays[i - 1]);
    const curr = new Date(uniqueDays[i]);
    const diffDays = Math.round((curr - prev) / 86400000);
    if (diffDays === 1) {
      run += 1;
    } else if (diffDays > 1) {
      run = 1;
    }
    longest = Math.max(longest, run);
  }

  // Current streak: walk backward from today (or from the most recent logged day)
  // through consecutive days.
  const daySet = new Set(uniqueDays);
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  let cursor = new Date(uniqueDays[uniqueDays.length - 1]);
  const mostRecent = toDateKey(cursor.toISOString());
  const daysSinceLast = Math.round((today - cursor) / 86400000);

  // If the most recent session is more than 1 day ago, the current streak is broken.
  if (daysSinceLast > 1) {
    return { current: 0, longest };
  }

  let current = 1;
  let check = new Date(cursor);
  for (let i = uniqueDays.length - 2; i >= 0; i--) {
    check.setDate(check.getDate() - 1);
    const key = toDateKey(check.toISOString());
    if (daySet.has(key)) {
      current += 1;
    } else {
      break;
    }
  }

  return { current, longest };
}

export function totalMinutes(sessions) {
  return sessions.reduce((sum, s) => sum + Number(s.durationMinutes || 0), 0);
}

// Formats a raw minute count as "Xh Ym" (e.g. 220 -> "3h 40m") instead of a
// decimal-hour string like "3.7h". Working from raw minutes (not a rounded
// hours figure) avoids drift, e.g. 220min should read 3h 40m, not 3h 42m.
export function formatHoursMinutes(totalMins) {
  const mins = Math.round(totalMins);
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  if (h === 0) return `${m}m`;
  if (m === 0) return `${h}h`;
  return `${h}h ${m}m`;
}

export function minutesThisWeek(sessions) {
  const now = new Date();
  const startOfWeek = new Date(now);
  startOfWeek.setDate(now.getDate() - now.getDay());
  startOfWeek.setHours(0, 0, 0, 0);

  return sessions
    .filter((s) => new Date(s.date) >= startOfWeek)
    .reduce((sum, s) => sum + Number(s.durationMinutes || 0), 0);
}

// Counts distinct days (not raw sessions) a habit was logged this week, so logging
// twice in one day doesn't inflate progress toward a "times per week" target.
export function daysLoggedThisWeek(sessions) {
  const now = new Date();
  const startOfWeek = new Date(now);
  startOfWeek.setDate(now.getDate() - now.getDay());
  startOfWeek.setHours(0, 0, 0, 0);

  const daysThisWeek = new Set(
    sessions
      .filter((s) => new Date(s.date) >= startOfWeek)
      .map((s) => toDateKey(s.date))
  );
  return daysThisWeek.size;
}