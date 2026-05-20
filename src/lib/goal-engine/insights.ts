// ─────────────────────────────────────────────────────────────────────────────
// Supportive Insight Generator
// Pure TypeScript — no React/Next imports. Portable to React Native.
//
// Insights are data-reflective: they reference the user's actual numbers
// (completed count, target, streak) and category-specific language so
// each message feels personal, not generic.
// ─────────────────────────────────────────────────────────────────────────────

import type {
  WeeklyProgressData,
  SupportiveInsight,
  ProgressState,
  GoalCategory,
  WeeklyGoal,
} from "./types";

// ─── Category-specific behavioral language ───────────────────────────────────

const categoryVerbs: Record<
  GoalCategory,
  { past: string; noun: string; session: string }
> = {
  sleep:       { past: "slept early",            noun: "sleep",      session: "night of good sleep"  },
  mindfulness: { past: "meditated",              noun: "mindfulness", session: "meditation"           },
  movement:    { past: "moved your body",         noun: "movement",   session: "session"              },
  nutrition:   { past: "nourished yourself",      noun: "nutrition",  session: "nourishing day"       },
  breathwork:  { past: "done breathwork",         noun: "breathwork", session: "breathing session"    },
  journaling:  { past: "journaled",              noun: "journaling", session: "journal entry"        },
};

// ─── Helper: pluralise "day/days" ─────────────────────────────────────────

function days(n: number) {
  return `${n} day${n !== 1 ? "s" : ""}`;
}
function times(n: number) {
  return `${n} time${n !== 1 ? "s" : ""}`;
}

// ─── Data-reflective template builder ────────────────────────────────────────

function buildInsight(
  state: ProgressState,
  completedCount: number,
  targetCount: number,
  remainingDays: number,
  currentStreak: number,
  category: GoalCategory
): { message: string; tone: SupportiveInsight["tone"] } {
  const v = categoryVerbs[category];
  const needed = targetCount - completedCount;

  switch (state) {
    case "not_started": {
      return {
        message: `You haven't ${v.past} yet this week. There ${remainingDays === 1 ? "is" : "are"} still ${days(remainingDays)} left — what would one ${v.session} look like today?`,
        tone: "gentle",
      };
    }

    case "early": {
      if (currentStreak >= 2) {
        return {
          message: `You've ${v.past} ${days(currentStreak)} in a row to start the week. A gentle rhythm is already forming.`,
          tone: "encouraging",
        };
      }
      return {
        message: `You've ${v.past} ${times(completedCount)} so far this week. An early start is still a start — keep coming back.`,
        tone: "gentle",
      };
    }

    case "on_track": {
      // One away from goal
      if (completedCount === targetCount - 1) {
        return {
          message: `You've ${v.past} ${completedCount} out of ${targetCount} days. One more ${v.session} and you've hit your goal — you're right there.`,
          tone: "encouraging",
        };
      }
      // Strong streak
      if (currentStreak >= 3) {
        return {
          message: `${currentStreak} days in a row of ${v.noun}. That consistency is quietly becoming part of who you are.`,
          tone: "encouraging",
        };
      }
      // Two in a row
      if (currentStreak === 2) {
        return {
          message: `You've ${v.past} ${completedCount} out of ${targetCount} days, including two in a row. Keep that thread going.`,
          tone: "grounding",
        };
      }
      // Default on-track
      return {
        message: `You've ${v.past} ${completedCount} out of ${targetCount} days so far. You're right on pace — keep showing up.`,
        tone: "encouraging",
      };
    }

    case "behind": {
      if (completedCount === 0) {
        return {
          message: `You haven't ${v.past} yet, but ${days(remainingDays)} remain. Even one ${v.session} this week makes this week count.`,
          tone: "gentle",
        };
      }
      // Tight: need more than 1 per day
      if (remainingDays === 1) {
        return {
          message: `You've ${v.past} ${completedCount} out of ${targetCount} days. Today is your last chance this week — even one more ${v.session} shifts the story.`,
          tone: "grounding",
        };
      }
      return {
        message: `You've ${v.past} ${completedCount} out of ${targetCount} days. You need ${needed} more in ${days(remainingDays)} — one at a time.`,
        tone: "grounding",
      };
    }

    case "completed": {
      if (currentStreak >= 3) {
        return {
          message: `You've ${v.past} ${completedCount} out of ${targetCount} days — including ${currentStreak} in a row to close the week. That's real follow-through.`,
          tone: "celebratory",
        };
      }
      return {
        message: `You've ${v.past} ${completedCount} out of ${targetCount} days this week. Goal reached — let this feel like evidence that your rhythm works.`,
        tone: "celebratory",
      };
    }

    case "expired": {
      if (completedCount === 0) {
        return {
          message: `This week passed without any ${v.noun}. No judgment — a fresh intention is always just one breath away.`,
          tone: "gentle",
        };
      }
      if (completedCount >= targetCount) {
        return {
          message: `You finished the week having ${v.past} ${completedCount} out of ${targetCount} days. That kind of follow-through builds real momentum.`,
          tone: "celebratory",
        };
      }
      return {
        message: `You ${v.past} ${completedCount} out of ${targetCount} days this week. Returning next week is what the practice is about.`,
        tone: "gentle",
      };
    }

    default:
      return {
        message: `Each check-in is a small vote for the version of yourself you're building.`,
        tone: "encouraging",
      };
  }
}

// ─── Public API ───────────────────────────────────────────────────────────────

/**
 * Generates a warm, data-reflective insight message based on the user's
 * actual progress numbers, streak, and goal category.
 *
 * @param progress - computed progress data (includes completedCount, streak, etc.)
 * @param goal     - the weekly goal (for category + title context)
 */
export function generateSupportiveInsight(
  progress: WeeklyProgressData,
  goal: WeeklyGoal | GoalCategory  // Accept either full goal or just category (backward compat)
): SupportiveInsight {
  const { progressState, completedCount, targetCount, remainingDays, currentStreak } = progress;

  // Support both calling patterns: generateSupportiveInsight(progress, goal) or (progress, category)
  const category: GoalCategory =
    typeof goal === "string" ? goal : goal.category;

  const { message, tone } = buildInsight(
    progressState,
    completedCount,
    targetCount,
    remainingDays,
    currentStreak,
    category
  );

  return { message, tone, progressState };
}
