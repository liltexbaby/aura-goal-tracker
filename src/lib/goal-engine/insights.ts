// ─────────────────────────────────────────────────────────────────────────────
// Supportive Insight Generator
// Pure TypeScript — no React/Next imports. Portable to React Native.
// ─────────────────────────────────────────────────────────────────────────────

import type {
  WeeklyProgressData,
  SupportiveInsight,
  ProgressState,
  GoalCategory,
} from "./types";

// Each state has multiple copy variations — we pick based on remaining days
// and target count to keep messages from feeling generic.

const insightsByState: Record<
  ProgressState,
  Array<{
    message: string;
    tone: SupportiveInsight["tone"];
  }>
> = {
  not_started: [
    {
      message:
        "Your intention is already set. The first step is always the smallest — what feels right today?",
      tone: "encouraging",
    },
    {
      message:
        "Beginning is its own kind of courage. There's no perfect moment, just this one.",
      tone: "gentle",
    },
    {
      message:
        "You chose this goal for a reason. Let that reason guide a single, gentle action today.",
      tone: "grounding",
    },
  ],
  early: [
    {
      message:
        "You've started. That matters more than you know. Keep this gentle momentum going.",
      tone: "encouraging",
    },
    {
      message:
        "The week is fresh and so is your intention. Each day you show up is a quiet promise kept.",
      tone: "gentle",
    },
    {
      message:
        "Early days carry a special kind of possibility. You're already in motion.",
      tone: "encouraging",
    },
  ],
  on_track: [
    {
      message:
        "You're right where you need to be. Your consistency is quietly building something real.",
      tone: "encouraging",
    },
    {
      message:
        "This is what rhythm looks like — not perfect, just present. You're doing it.",
      tone: "grounding",
    },
    {
      message:
        "You've found your pace. Trust it. Let the rest of the week unfold from here.",
      tone: "gentle",
    },
    {
      message:
        "Every check-in is a small vote for the version of yourself you're becoming.",
      tone: "encouraging",
    },
  ],
  behind: [
    {
      message:
        "This week got away from you a little. That's okay — reset gently or choose one grounding action today.",
      tone: "gentle",
    },
    {
      message:
        "Life doesn't always follow our plans. What matters is what you choose right now.",
      tone: "grounding",
    },
    {
      message:
        "You're one check-in away from turning this around. A small action tonight keeps the promise you made to yourself.",
      tone: "encouraging",
    },
    {
      message:
        "There's still time. Not for perfection — just for presence. One moment at a time.",
      tone: "gentle",
    },
  ],
  completed: [
    {
      message:
        "You've reached your goal this week. Let this feel like evidence that your rhythm is working.",
      tone: "celebratory",
    },
    {
      message:
        "You did it. This kind of follow-through builds trust with yourself — that's the real reward.",
      tone: "celebratory",
    },
    {
      message:
        "Goal complete. Take a breath and feel this fully. You showed up for yourself.",
      tone: "celebratory",
    },
    {
      message:
        "Consistency compounds. You're building something quietly powerful, week by week.",
      tone: "celebratory",
    },
  ],
  expired: [
    {
      message:
        "This week is behind you. Whatever happened, a new intention is always just one breath away.",
      tone: "gentle",
    },
    {
      message:
        "Every week is a fresh start. What would you like to nurture next?",
      tone: "grounding",
    },
    {
      message:
        "Wellness isn't about streaks — it's about returning. You can always return.",
      tone: "gentle",
    },
  ],
};

/**
 * Picks a consistent (non-random) insight for a given progress state
 * using the completed count as a deterministic seed for variety.
 */
function pickInsight(
  state: ProgressState,
  seed: number
): SupportiveInsight["tone"] extends never ? never : { message: string; tone: SupportiveInsight["tone"] } {
  const pool = insightsByState[state];
  const index = seed % pool.length;
  return pool[index];
}

/**
 * Category-aware postscripts that add specificity to the insight.
 */
const categoryPostscripts: Partial<Record<GoalCategory, string>> = {
  sleep: " Your body does its best healing in the quiet hours.",
  breathwork: " Even one conscious breath is a moment of returning home.",
  journaling: " Writing is one of the gentlest forms of self-knowledge.",
  mindfulness: " Presence is the practice. You're already practicing.",
  movement: " Your body is grateful for every way you move it.",
  nutrition: " Nourishment is an act of care, not control.",
};

/**
 * Generates a warm, emotionally intelligent insight message
 * based on the user's current progress and goal category.
 *
 * @param progress - computed progress data
 * @param category - the goal category for added specificity
 * @param seed - deterministic variation seed (use completedCount)
 */
export function generateSupportiveInsight(
  progress: WeeklyProgressData,
  category: GoalCategory,
  seed?: number
): SupportiveInsight {
  const { progressState, completedCount, remainingDays } = progress;
  const effectiveSeed = seed ?? completedCount + remainingDays;

  const picked = pickInsight(progressState, effectiveSeed);

  // Add category postscript for on_track/completed states (not when behind/expired to keep it clean)
  let message = picked.message;
  if (
    progressState === "on_track" ||
    progressState === "completed" ||
    progressState === "early"
  ) {
    const postscript = categoryPostscripts[category];
    if (postscript) {
      message = message + postscript;
    }
  }

  return {
    message,
    tone: picked.tone,
    progressState,
  };
}
