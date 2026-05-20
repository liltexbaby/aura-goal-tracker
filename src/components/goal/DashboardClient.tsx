"use client";

import { useOptimistic, useTransition, useMemo } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { toggleCheckin } from "@/server/goal-actions";
import { calculateWeeklyProgress } from "@/lib/goal-engine/progress";
import { generateSupportiveInsight } from "@/lib/goal-engine/insights";
import { generateRecommendations } from "@/lib/goal-engine/recommendations";
import { WeeklyProgress } from "@/components/goal/WeeklyProgress";
import { DailyCheckInGrid } from "@/components/goal/DailyCheckInGrid";
import { InsightCard } from "@/components/goal/InsightCard";
import { RecommendationCard } from "@/components/goal/RecommendationCard";
import type { WeeklyGoal, GoalCheckin } from "@/lib/goal-engine/types";

interface DashboardClientProps {
  goal: WeeklyGoal;
  initialCheckins: GoalCheckin[];
}

const fadeVariants = {
  initial: { opacity: 0, y: 6 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -6 },
};

const fadeTransition = {
  duration: 0.35,
  ease: [0.4, 0, 0.2, 1] as [number, number, number, number],
};

export function DashboardClient({ goal, initialCheckins }: DashboardClientProps) {
  const [, startTransition] = useTransition();

  // Optimistic checkins — lifted here so insight + recommendations react immediately
  const [optimisticCheckins, updateOptimisticCheckins] = useOptimistic(
    initialCheckins,
    (
      current: GoalCheckin[],
      update: { date: string; completed: boolean }
    ): GoalCheckin[] => {
      const existing = current.find((c) => c.checkin_date === update.date);
      if (existing) {
        return current.map((c) =>
          c.checkin_date === update.date ? { ...c, completed: update.completed } : c
        );
      }
      // Add a new optimistic check-in
      return [
        ...current,
        {
          id: `optimistic-${update.date}`,
          goal_id: goal.id,
          checkin_date: update.date,
          completed: update.completed,
          mood: null,
          note: null,
          created_at: new Date().toISOString(),
        },
      ];
    }
  );

  // Re-derive everything from optimistic state on every render
  const progress = useMemo(
    () => calculateWeeklyProgress(goal, optimisticCheckins),
    [goal, optimisticCheckins]
  );

  const insight = useMemo(
    () => generateSupportiveInsight(progress, goal),
    [progress, goal]
  );

  const recommendations = useMemo(
    () => generateRecommendations(goal.category, progress, 3),
    [goal.category, progress]
  );

  function handleToggle(date: string, currentCompleted: boolean) {
    const newCompleted = !currentCompleted;
    startTransition(async () => {
      updateOptimisticCheckins({ date, completed: newCompleted });
      await toggleCheckin(goal.id, date, newCompleted);
    });
  }

  // Stable key for insight fade — change whenever the message changes
  const insightKey = insight.message.slice(0, 40);

  // Stable key for recommendations — change when the top rec changes
  const recsKey = recommendations.map((r) => r.id).join(",");

  return (
    <div className="space-y-4">
      {/* Progress ring — re-renders with optimistic data but no fade needed */}
      <WeeklyProgress progress={progress} />

      {/* Daily check-in grid */}
      <DailyCheckInGrid
        days={progress.dayStatuses}
        onToggle={handleToggle}
      />

      {/* Insight — fades when the message changes */}
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={insightKey}
          variants={fadeVariants}
          initial="initial"
          animate="animate"
          exit="exit"
          transition={fadeTransition}
        >
          <InsightCard insight={insight} />
        </motion.div>
      </AnimatePresence>

      {/* Recommendations — fades when the set changes */}
      <section>
        <div className="flex items-center justify-between mb-3 px-1">
          <h2 className="text-xs font-medium uppercase tracking-widest text-aura-warm-gray">
            Recommended for you
          </h2>
          <span className="text-[10px] text-aura-warm-gray-light tracking-wide">
            Powered by Aura · placeholder
          </span>
        </div>
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={recsKey}
            variants={fadeVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            transition={fadeTransition}
            className="space-y-3"
          >
            {recommendations.map((rec) => (
              <RecommendationCard key={rec.id} recommendation={rec} />
            ))}
          </motion.div>
        </AnimatePresence>
      </section>
    </div>
  );
}
