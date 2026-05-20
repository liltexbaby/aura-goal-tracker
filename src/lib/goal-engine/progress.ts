// ─────────────────────────────────────────────────────────────────────────────
// Goal Progress Utilities
// Pure TypeScript — no React/Next imports. Portable to React Native.
// ─────────────────────────────────────────────────────────────────────────────

import type {
  WeeklyGoal,
  GoalCheckin,
  WeeklyProgressData,
  DayStatus,
  ProgressState,
} from "./types";

const DAY_LABELS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

/**
 * Formats a Date to an ISO date string "YYYY-MM-DD" in local time.
 * Avoids UTC timezone shift issues.
 */
export function toLocalDateString(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

/**
 * Parses an ISO date string "YYYY-MM-DD" into a local Date object (midnight).
 */
export function parseLocalDate(dateStr: string): Date {
  const [y, m, d] = dateStr.split("-").map(Number);
  return new Date(y, m - 1, d);
}

/**
 * Returns the number of whole days remaining in the goal period,
 * counting today as a remaining day if the goal is not yet met.
 */
export function getRemainingDays(goal: WeeklyGoal, today = new Date()): number {
  const end = parseLocalDate(goal.period_end);
  const todayMidnight = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const diffMs = end.getTime() - todayMidnight.getTime();
  const diffDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
  return Math.max(0, diffDays + 1); // +1 to include today
}

/**
 * Returns how many check-ins per remaining day are needed to hit the target.
 * Returns 0 if already completed, Infinity if no days remain.
 */
export function getRequiredPace(
  goal: WeeklyGoal,
  completedCount: number,
  today = new Date()
): number {
  const remaining = getRemainingDays(goal, today);
  const needed = goal.target_count - completedCount;
  if (needed <= 0) return 0;
  if (remaining === 0) return Infinity;
  return needed / remaining;
}

/**
 * Determines the narrative progress state for use in insights + UI.
 */
function deriveProgressState(
  completedCount: number,
  targetCount: number,
  remainingDays: number,
  requiredPace: number,
  today: Date,
  periodEnd: Date
): ProgressState {
  if (today > periodEnd) return "expired";
  if (completedCount >= targetCount) return "completed";
  if (completedCount === 0) return "not_started";

  // "Early" = within the first 2 days and only 0–1 check-ins
  if (remainingDays >= 5 && completedCount <= 1) return "early";

  // Behind = need more than 1 check-in per remaining day
  if (requiredPace > 1) return "behind";

  return "on_track";
}

/**
 * Generates the status for each day of the goal period.
 */
function buildDayStatuses(
  goal: WeeklyGoal,
  checkins: GoalCheckin[],
  today: Date
): DayStatus[] {
  const start = parseLocalDate(goal.period_start);
  const end = parseLocalDate(goal.period_end);
  const todayStr = toLocalDateString(today);

  const checkinMap = new Map<string, GoalCheckin>();
  for (const c of checkins) {
    checkinMap.set(c.checkin_date, c);
  }

  const days: DayStatus[] = [];
  const cursor = new Date(start);

  while (cursor <= end) {
    const dateStr = toLocalDateString(cursor);
    const checkin = checkinMap.get(dateStr);
    const isToday = dateStr === todayStr;
    const isPast = dateStr < todayStr;
    const isFuture = dateStr > todayStr;

    days.push({
      date: dateStr,
      label: DAY_LABELS[cursor.getDay()],
      dayNumber: cursor.getDate(),
      isToday,
      isPast,
      isFuture,
      completed: checkin?.completed ?? false,
      checkinId: checkin?.id ?? null,
      mood: checkin?.mood ?? null,
    });

    cursor.setDate(cursor.getDate() + 1);
  }

  return days;
}

/**
 * Calculates the current streak of consecutive completed days ending on
 * today or yesterday (so a streak doesn't break just because today isn't
 * checked in yet).
 */
function calculateCurrentStreak(dayStatuses: DayStatus[], today: Date): number {
  const todayStr = toLocalDateString(today);

  // Build a set of completed dates for fast lookup
  const completedDates = new Set(
    dayStatuses.filter((d) => d.completed).map((d) => d.date)
  );

  // Walk backwards from today; stop at the first non-completed day
  let streak = 0;
  const cursor = new Date(today);

  // Allow streak to start from yesterday if today isn't checked in yet
  if (!completedDates.has(todayStr)) {
    cursor.setDate(cursor.getDate() - 1);
  }

  while (true) {
    const dateStr = toLocalDateString(cursor);
    if (!completedDates.has(dateStr)) break;
    streak++;
    cursor.setDate(cursor.getDate() - 1);
    // Don't go before the week started
    if (streak > 7) break;
  }

  return streak;
}

/**
 * Main progress calculation function.
 * Takes a goal + its check-ins and returns all derived progress data.
 */
export function calculateWeeklyProgress(
  goal: WeeklyGoal,
  checkins: GoalCheckin[],
  today = new Date()
): WeeklyProgressData {
  const completedCheckins = checkins.filter((c) => c.completed);
  const completedCount = completedCheckins.length;
  const targetCount = goal.target_count;
  const percentage = targetCount > 0
    ? Math.min(100, Math.round((completedCount / targetCount) * 100))
    : 0;

  const remainingDays = getRemainingDays(goal, today);
  const requiredPace = getRequiredPace(goal, completedCount, today);
  const periodEnd = parseLocalDate(goal.period_end);

  const progressState = deriveProgressState(
    completedCount,
    targetCount,
    remainingDays,
    requiredPace,
    today,
    periodEnd
  );

  // Ahead = on pace or better (completed more than proportionally expected)
  const daysPassed = 7 - remainingDays;
  const expectedByNow = daysPassed > 0
    ? (targetCount / 7) * daysPassed
    : 0;
  const isAhead = completedCount >= expectedByNow && completedCount < targetCount;
  const isBehind = progressState === "behind";

  const dayStatuses = buildDayStatuses(goal, checkins, today);
  const currentStreak = calculateCurrentStreak(dayStatuses, today);

  return {
    completedCount,
    targetCount,
    percentage,
    remainingDays,
    requiredPace,
    progressState,
    isAhead,
    isBehind,
    currentStreak,
    dayStatuses,
  };
}
