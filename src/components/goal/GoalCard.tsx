"use client";

import { Calendar, Target } from "lucide-react";
import { format } from "date-fns";
import type { WeeklyGoal } from "@/lib/goal-engine/types";
import { parseLocalDate } from "@/lib/goal-engine/progress";
import { ResetGoalDialog } from "@/components/goal/ResetGoalDialog";

interface GoalCardProps {
  goal: WeeklyGoal;
}

const CATEGORY_CONFIG: Record<
  WeeklyGoal["category"],
  { label: string; emoji: string; color: string }
> = {
  mindfulness: { label: "Mindfulness", emoji: "🌿", color: "bg-aura-sage/15 text-aura-sage" },
  sleep:       { label: "Sleep",       emoji: "🌙", color: "bg-aura-blush/40 text-aura-charcoal-soft" },
  movement:    { label: "Movement",    emoji: "✦",  color: "bg-aura-mist text-aura-charcoal-soft" },
  nutrition:   { label: "Nutrition",   emoji: "🌱", color: "bg-aura-sage/10 text-aura-sage" },
  breathwork:  { label: "Breathwork",  emoji: "◎",  color: "bg-aura-beige text-aura-charcoal-soft" },
  journaling:  { label: "Journaling",  emoji: "✦",  color: "bg-aura-blush/30 text-aura-charcoal-soft" },
};

export function GoalCard({ goal }: GoalCardProps) {
  const config = CATEGORY_CONFIG[goal.category];
  const start = parseLocalDate(goal.period_start);
  const end = parseLocalDate(goal.period_end);
  const dateRange = `${format(start, "MMM d")} – ${format(end, "MMM d")}`;

  return (
    <div
      className="rounded-[1.25rem] bg-white p-6 border border-aura-mist"
      style={{ boxShadow: "var(--shadow-card)" }}
    >
      {/* Category badge + edit icon + date */}
      <div className="flex items-start justify-between gap-3 mb-4">
        <span
          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium tracking-wide ${config.color}`}
        >
          <span>{config.emoji}</span>
          {config.label}
        </span>

        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5 text-xs text-aura-warm-gray">
            <Calendar size={12} strokeWidth={1.5} />
            <span>{dateRange}</span>
          </div>
          {/* Edit / reset icon — opens the dialog directly from the card */}
          <ResetGoalDialog goal={goal} variant="icon" />
        </div>
      </div>

      {/* Goal title */}
      <h2
        className="font-serif text-xl text-aura-charcoal leading-snug mb-3"
        style={{ fontFamily: "var(--font-serif)" }}
      >
        {goal.title}
      </h2>

      {/* Target */}
      <div className="flex items-center gap-1.5 text-sm text-aura-warm-gray">
        <Target size={13} strokeWidth={1.5} />
        <span>
          {goal.target_count} day{goal.target_count !== 1 ? "s" : ""} this week
        </span>
      </div>
    </div>
  );
}
