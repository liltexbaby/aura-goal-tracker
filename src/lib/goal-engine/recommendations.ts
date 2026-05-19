// ─────────────────────────────────────────────────────────────────────────────
// Recommendation Generator
// Pure TypeScript — no React/Next imports. Portable to React Native.
// ─────────────────────────────────────────────────────────────────────────────

import type {
  GoalCategory,
  WeeklyProgressData,
  Recommendation,
  RecommendationType,
} from "./types";

// ─── Recommendation library ───────────────────────────────────────────────────

const RECOMMENDATIONS: Record<string, Recommendation> = {
  // Journaling
  journal_reflection: {
    id: "journal_reflection",
    type: "journal",
    title: "Evening Reflection",
    description: "Spend 5 minutes writing about one thing that felt good today, however small.",
    actionLabel: "Open Journal",
    durationMinutes: 5,
    icon: "BookOpen",
  },
  journal_intention: {
    id: "journal_intention",
    type: "journal",
    title: "Morning Intention",
    description: "Write down one word that you want to carry through today. Let it guide you.",
    actionLabel: "Set Intention",
    durationMinutes: 3,
    icon: "PenLine",
  },
  journal_gratitude: {
    id: "journal_gratitude",
    type: "journal",
    title: "Gratitude Practice",
    description: "Name three things — big or small — that you're grateful for right now.",
    actionLabel: "Write",
    durationMinutes: 5,
    icon: "Heart",
  },

  // Breathing
  breathing_box: {
    id: "breathing_box",
    type: "breathing",
    title: "Box Breathing",
    description: "A gentle 4-4-4-4 pattern to calm your nervous system and return to center.",
    actionLabel: "Begin",
    durationMinutes: 4,
    icon: "Wind",
  },
  breathing_478: {
    id: "breathing_478",
    type: "breathing",
    title: "4-7-8 Breath",
    description: "Inhale for 4, hold for 7, exhale for 8. Deeply calming for the mind and body.",
    actionLabel: "Begin",
    durationMinutes: 3,
    icon: "Wind",
  },
  breathing_coherence: {
    id: "breathing_coherence",
    type: "breathing",
    title: "Heart Coherence Breathing",
    description: "Breathe slowly and evenly for 5 minutes to bring your heart rate into rhythm.",
    actionLabel: "Begin",
    durationMinutes: 5,
    icon: "Waves",
  },

  // Mood
  mood_check: {
    id: "mood_check",
    type: "mood_check",
    title: "Check In With Yourself",
    description: "Pause and notice how you're really feeling. No judgment, just awareness.",
    actionLabel: "Check In",
    durationMinutes: 2,
    icon: "Smile",
  },

  // Sleep
  sleep_wind_down: {
    id: "sleep_wind_down",
    type: "sleep_wind_down",
    title: "Sleep Wind-Down",
    description: "A guided 10-minute sequence to ease tension and prepare your body for rest.",
    actionLabel: "Begin Wind-Down",
    durationMinutes: 10,
    icon: "Moon",
  },
  sleep_body_scan: {
    id: "sleep_body_scan",
    type: "sleep_wind_down",
    title: "Body Scan Meditation",
    description: "Release tension from head to toe with a slow, conscious body scan.",
    actionLabel: "Begin",
    durationMinutes: 12,
    icon: "Moon",
  },

  // Meditation / mindfulness sessions
  meditation_morning: {
    id: "meditation_morning",
    type: "meditation",
    title: "Morning Stillness",
    description: "Start with 7 minutes of quiet sitting. Let the day come to you, not the other way.",
    actionLabel: "Start Session",
    durationMinutes: 7,
    icon: "Sparkles",
  },
  meditation_grounding: {
    id: "meditation_grounding",
    type: "meditation",
    title: "Grounding Meditation",
    description: "Feel your feet on the floor. Notice what's here, right now. 5 minutes of presence.",
    actionLabel: "Start Session",
    durationMinutes: 5,
    icon: "Leaf",
  },
  meditation_compassion: {
    id: "meditation_compassion",
    type: "meditation",
    title: "Self-Compassion Practice",
    description: "A gentle meditation on being kind to yourself, especially on harder days.",
    actionLabel: "Start Session",
    durationMinutes: 8,
    icon: "Heart",
  },

  // Featured sessions
  session_sleep: {
    id: "session_sleep",
    type: "session",
    title: "Restful Sleep Series",
    description: "Three sessions designed to build a calming pre-sleep ritual over the week.",
    actionLabel: "Explore",
    icon: "Stars",
  },
  session_stress: {
    id: "session_stress",
    type: "session",
    title: "Stress Relief Sessions",
    description: "Quick, effective tools for when life feels like a lot. Available anytime.",
    actionLabel: "Explore",
    icon: "Flower2",
  },
  session_movement: {
    id: "session_movement",
    type: "session",
    title: "Mindful Movement",
    description: "Gentle stretching and movement flows to reconnect body and breath.",
    actionLabel: "Explore",
    icon: "Activity",
  },
};

// ─── Category → recommendation mapping ───────────────────────────────────────

type RecommendationPool = Array<Recommendation>;

function getCategoryRecommendations(category: GoalCategory): RecommendationPool {
  switch (category) {
    case "mindfulness":
      return [
        RECOMMENDATIONS.meditation_morning,
        RECOMMENDATIONS.meditation_grounding,
        RECOMMENDATIONS.mood_check,
        RECOMMENDATIONS.journal_reflection,
        RECOMMENDATIONS.breathing_coherence,
      ];
    case "sleep":
      return [
        RECOMMENDATIONS.sleep_wind_down,
        RECOMMENDATIONS.sleep_body_scan,
        RECOMMENDATIONS.breathing_478,
        RECOMMENDATIONS.meditation_grounding,
        RECOMMENDATIONS.session_sleep,
      ];
    case "movement":
      return [
        RECOMMENDATIONS.session_movement,
        RECOMMENDATIONS.breathing_box,
        RECOMMENDATIONS.meditation_morning,
        RECOMMENDATIONS.journal_intention,
        RECOMMENDATIONS.mood_check,
      ];
    case "nutrition":
      return [
        RECOMMENDATIONS.journal_gratitude,
        RECOMMENDATIONS.mood_check,
        RECOMMENDATIONS.meditation_grounding,
        RECOMMENDATIONS.breathing_coherence,
        RECOMMENDATIONS.journal_reflection,
      ];
    case "breathwork":
      return [
        RECOMMENDATIONS.breathing_box,
        RECOMMENDATIONS.breathing_coherence,
        RECOMMENDATIONS.breathing_478,
        RECOMMENDATIONS.meditation_grounding,
        RECOMMENDATIONS.sleep_wind_down,
      ];
    case "journaling":
      return [
        RECOMMENDATIONS.journal_intention,
        RECOMMENDATIONS.journal_reflection,
        RECOMMENDATIONS.journal_gratitude,
        RECOMMENDATIONS.mood_check,
        RECOMMENDATIONS.meditation_compassion,
      ];
  }
}

/**
 * Generates 2–3 contextual recommendations based on goal category and progress state.
 * Deterministic — same inputs yield same outputs (safe for server rendering).
 */
export function generateRecommendations(
  category: GoalCategory,
  progress: WeeklyProgressData,
  count = 3
): Recommendation[] {
  const pool = getCategoryRecommendations(category);
  const { progressState } = progress;

  // Reorder pool based on progress state to surface most relevant first
  let reordered = [...pool];

  if (progressState === "behind" || progressState === "not_started") {
    // Surface quick, low-friction options first
    reordered = [
      ...pool.filter((r) => (r.durationMinutes ?? 99) <= 5),
      ...pool.filter((r) => (r.durationMinutes ?? 99) > 5),
    ];
  } else if (progressState === "completed") {
    // Surface deeper/longer practices as a reward
    reordered = [
      ...pool.filter((r) => (r.durationMinutes ?? 0) >= 8),
      ...pool.filter((r) => (r.durationMinutes ?? 0) < 8),
    ];
  }

  // Always include a mood check-in if user has been behind
  if (progressState === "behind" || progressState === "expired") {
    const hasMoodCheck = reordered.some((r) => r.type === "mood_check");
    if (!hasMoodCheck) {
      reordered = [RECOMMENDATIONS.mood_check, ...reordered];
    }
  }

  return reordered.slice(0, count);
}
