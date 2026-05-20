// ─────────────────────────────────────────────────────────────────────────────
// Goal Engine Types
// Pure TypeScript — no React/Next imports. Portable to React Native.
// ─────────────────────────────────────────────────────────────────────────────

export type GoalCategory =
  | "mindfulness"
  | "sleep"
  | "movement"
  | "nutrition"
  | "breathwork"
  | "journaling";

export type GoalStatus = "active" | "completed" | "reset" | "expired";

export type MoodLevel = "great" | "good" | "okay" | "low" | "difficult";

/** Mirrors the weekly_goals Supabase table */
export interface WeeklyGoal {
  id: string;
  user_id: string | null;
  title: string;
  category: GoalCategory;
  target_count: number;
  period_start: string; // ISO date string "YYYY-MM-DD"
  period_end: string;   // ISO date string "YYYY-MM-DD"
  status: GoalStatus;
  created_at: string;
}

/** Mirrors the goal_checkins Supabase table */
export interface GoalCheckin {
  id: string;
  goal_id: string;
  checkin_date: string; // ISO date string "YYYY-MM-DD"
  completed: boolean;
  mood: MoodLevel | null;
  note: string | null;
  created_at: string;
}

// ─── Computed / derived types ────────────────────────────────────────────────

export type ProgressState =
  | "not_started"
  | "early"
  | "on_track"
  | "behind"
  | "completed"
  | "expired";

export interface WeeklyProgressData {
  completedCount: number;
  targetCount: number;
  percentage: number;
  remainingDays: number;
  requiredPace: number; // check-ins needed per remaining day
  progressState: ProgressState;
  isAhead: boolean;
  isBehind: boolean;
  /** Consecutive completed days ending on today or yesterday */
  currentStreak: number;
  dayStatuses: DayStatus[];
}

export interface DayStatus {
  date: string;     // ISO date string
  label: string;    // "Mon", "Tue", etc.
  dayNumber: number; // 1–31
  isToday: boolean;
  isPast: boolean;
  isFuture: boolean;
  completed: boolean;
  checkinId: string | null;
  mood: MoodLevel | null;
}

// ─── Insight & Recommendation types ─────────────────────────────────────────

export interface SupportiveInsight {
  message: string;
  tone: "encouraging" | "celebratory" | "gentle" | "grounding";
  progressState: ProgressState;
}

export type RecommendationType =
  | "journal"
  | "breathing"
  | "mood_check"
  | "sleep_wind_down"
  | "meditation"
  | "session";

export interface Recommendation {
  id: string;
  type: RecommendationType;
  title: string;
  description: string;
  actionLabel: string;
  durationMinutes?: number;
  icon: string; // lucide icon name
}

// ─── Form / action types ─────────────────────────────────────────────────────

export interface CreateGoalInput {
  title: string;
  category: GoalCategory;
  targetCount: number;
}

export interface UpdateGoalInput {
  title?: string;
  targetCount?: number;
}

export interface ActionResult<T = void> {
  success: boolean;
  data?: T;
  error?: string;
}
