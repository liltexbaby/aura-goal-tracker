"use client";

import { useActionState, useState } from "react";
import { motion } from "framer-motion";
import { createGoal } from "@/server/goal-actions";
import type { GoalCategory, ActionResult, WeeklyGoal } from "@/lib/goal-engine/types";

const CATEGORIES: Array<{
  value: GoalCategory;
  label: string;
  emoji: string;
  description: string;
}> = [
  { value: "mindfulness", label: "Mindfulness", emoji: "🌿", description: "Meditation, presence, awareness" },
  { value: "sleep",       label: "Sleep",       emoji: "🌙", description: "Rest, wind-down, recovery" },
  { value: "movement",    label: "Movement",    emoji: "◎",  description: "Exercise, walks, stretching" },
  { value: "nutrition",   label: "Nutrition",   emoji: "🌱", description: "Nourishment, hydration, eating well" },
  { value: "breathwork",  label: "Breathwork",  emoji: "○",  description: "Breathing exercises, calm, reset" },
  { value: "journaling",  label: "Journaling",  emoji: "✦",  description: "Reflection, gratitude, intention" },
];

const GOAL_PROMPTS: Partial<Record<GoalCategory, string>> = {
  mindfulness: "Meditate for 10 minutes each morning",
  sleep:       "Be in bed by 10:30pm and do a wind-down routine",
  movement:    "Take a 20-minute walk outside each day",
  nutrition:   "Drink 8 glasses of water and eat one nourishing meal",
  breathwork:  "Do a 5-minute breathing session to start the day",
  journaling:  "Write three things I'm grateful for each evening",
};

// ─── Animation helpers ────────────────────────────────────────────────────────

function fadeUp(delay: number) {
  return {
    initial: { opacity: 0, y: 16 },
    animate: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.5, ease: [0.4, 0, 0.2, 1] as [number, number, number, number], delay },
    },
  };
}

// ─── Component ────────────────────────────────────────────────────────────────

export function GoalSetupForm() {
  const [selectedCategory, setSelectedCategory] = useState<GoalCategory | null>(null);
  const [targetCount, setTargetCount] = useState(5);

  const [state, formAction, pending] = useActionState<ActionResult<WeeklyGoal>, FormData>(
    createGoal,
    { success: false }
  );

  const placeholder = selectedCategory
    ? GOAL_PROMPTS[selectedCategory] ?? "Describe your wellness goal for this week…"
    : "Choose a category above, then describe your intention…";

  return (
    <div className="w-full max-w-lg mx-auto">
      {/* Header — animates in first */}
      <motion.div {...fadeUp(0)} className="text-center mb-10">
        <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-aura-beige mb-4 text-xl">
          ◎
        </div>
        <h1
          className="font-serif text-3xl text-aura-charcoal mb-3"
          style={{ fontFamily: "var(--font-serif)" }}
        >
          What would you like to nurture this week?
        </h1>
        <p className="text-sm text-aura-warm-gray leading-relaxed max-w-sm mx-auto">
          Set one clear wellness intention. Small, specific goals are the ones that actually happen.
        </p>
      </motion.div>

      <form action={formAction} className="space-y-6">
        {/* Category picker */}
        <motion.div {...fadeUp(0.1)}>
          <p className="text-xs font-medium uppercase tracking-widest text-aura-warm-gray mb-3">
            Choose a focus
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
            {CATEGORIES.map((cat) => (
              <label
                key={cat.value}
                className={[
                  "relative cursor-pointer rounded-xl border p-3.5 transition-all duration-200",
                  selectedCategory === cat.value
                    ? "border-aura-charcoal bg-aura-mist"
                    : "border-aura-mist bg-white hover:border-aura-warm-gray-light hover:bg-aura-cream",
                ].join(" ")}
              >
                <input
                  type="radio"
                  name="category"
                  value={cat.value}
                  checked={selectedCategory === cat.value}
                  onChange={() => setSelectedCategory(cat.value)}
                  className="sr-only"
                  required
                />
                <div className="text-xl mb-1.5">{cat.emoji}</div>
                <div className="text-sm font-medium text-aura-charcoal">{cat.label}</div>
                <div className="text-[11px] text-aura-warm-gray mt-0.5 leading-tight">{cat.description}</div>
                {selectedCategory === cat.value && (
                  <span className="absolute top-2.5 right-2.5 w-4 h-4 rounded-full bg-aura-charcoal flex items-center justify-center">
                    <svg width="8" height="6" viewBox="0 0 8 6" fill="none" className="text-white">
                      <path d="M1 3L3 5L7 1" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </span>
                )}
              </label>
            ))}
          </div>
        </motion.div>

        {/* Intention textarea */}
        <motion.div {...fadeUp(0.5)}>
          <label
            htmlFor="goal-title"
            className="block text-xs font-medium uppercase tracking-widest text-aura-warm-gray mb-3"
          >
            Your intention
          </label>
          <textarea
            id="goal-title"
            name="title"
            rows={3}
            required
            placeholder={placeholder}
            className="w-full rounded-xl border border-aura-mist bg-white px-4 py-3 text-sm text-aura-charcoal placeholder:text-aura-warm-gray-light resize-none focus:border-aura-warm-gray focus:outline-none transition-colors leading-relaxed"
          />
        </motion.div>

        {/* Target days */}
        <motion.div {...fadeUp(0.6)}>
          <div className="flex items-center justify-between mb-3">
            <p className="text-xs font-medium uppercase tracking-widest text-aura-warm-gray">
              Target days
            </p>
            <span className="text-xs text-aura-charcoal-soft font-medium">
              {targetCount} day{targetCount !== 1 ? "s" : ""} this week
            </span>
          </div>
          <div className="flex gap-1.5">
            {[1, 2, 3, 4, 5, 6, 7].map((n) => (
              <label key={n} className="flex-1 cursor-pointer">
                <input
                  type="radio"
                  name="targetCount"
                  value={n}
                  checked={targetCount === n}
                  onChange={() => setTargetCount(n)}
                  className="sr-only peer"
                />
                <span className="flex h-10 items-center justify-center rounded-xl border border-aura-mist bg-white text-sm text-aura-warm-gray peer-checked:border-aura-charcoal peer-checked:text-aura-charcoal peer-checked:bg-aura-mist hover:border-aura-warm-gray-light transition-all duration-150 select-none">
                  {n}
                </span>
              </label>
            ))}
          </div>
          <p className="text-[11px] text-aura-warm-gray mt-2">
            Most people find 4–5 days more sustainable than 7.
          </p>
        </motion.div>

        {/* Error */}
        {state?.error && (
          <motion.p
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-sm text-red-500 text-center"
          >
            {state.error}
          </motion.p>
        )}

        {/* Submit */}
        <motion.div {...fadeUp(0.7)}>
          <button
            type="submit"
            disabled={pending || !selectedCategory}
            className="w-full rounded-full bg-aura-charcoal px-6 py-3.5 text-sm font-medium text-white hover:bg-aura-charcoal-soft disabled:opacity-40 disabled:cursor-not-allowed transition-all duration-150 active:scale-[0.98]"
          >
            {pending ? "Setting your intention…" : "Set this week's goal →"}
          </button>
          <p className="text-center text-xs text-aura-warm-gray mt-3">
            You can adjust or replace your goal at any time.
          </p>
        </motion.div>
      </form>
    </div>
  );
}
