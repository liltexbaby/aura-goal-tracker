"use client";

import { Check } from "lucide-react";
import type { DayStatus } from "@/lib/goal-engine/types";

interface DailyCheckInGridProps {
  days: DayStatus[];
  /** Called with the date string and its *current* completed state. Parent handles optimistic update. */
  onToggle: (date: string, currentCompleted: boolean) => void;
}

export function DailyCheckInGrid({ days, onToggle }: DailyCheckInGridProps) {
  return (
    <div
      className="rounded-[1.25rem] bg-white border border-aura-mist p-6"
      style={{ boxShadow: "var(--shadow-card)" }}
    >
      <div className="flex items-center justify-between mb-5">
        <h3 className="text-sm font-medium text-aura-charcoal">Daily Check-ins</h3>
        <span className="text-xs text-aura-warm-gray">
          Tap a day to mark it complete
        </span>
      </div>

      <div className="grid grid-cols-7 gap-2">
        {days.map((day) => (
          <DayCell
            key={day.date}
            day={day}
            onToggle={() => onToggle(day.date, day.completed)}
          />
        ))}
      </div>
    </div>
  );
}

interface DayCellProps {
  day: DayStatus;
  onToggle: () => void;
}

function DayCell({ day, onToggle }: DayCellProps) {
  const isInteractive = !day.isFuture;

  return (
    <div className="flex flex-col items-center gap-1.5">
      {/* Day label */}
      <span
        className={`text-[10px] font-medium uppercase tracking-wide ${
          day.isToday ? "text-aura-charcoal" : "text-aura-warm-gray-light"
        }`}
      >
        {day.label}
      </span>

      {/* Circle */}
      <button
        type="button"
        onClick={isInteractive ? onToggle : undefined}
        disabled={!isInteractive}
        aria-label={`${day.label} ${day.dayNumber} — ${day.completed ? "completed" : "not completed"}`}
        className={[
          "w-9 h-9 rounded-full flex items-center justify-center transition-all duration-200 select-none",
          day.completed
            ? "bg-aura-sage text-white shadow-sm"
            : day.isToday
            ? "bg-aura-cream border-2 border-aura-charcoal text-aura-charcoal ring-2 ring-aura-charcoal/10 ring-offset-1"
            : day.isPast
            ? "bg-aura-mist text-aura-warm-gray border border-aura-mist hover:border-aura-warm-gray-light cursor-pointer"
            : "bg-aura-cream text-aura-warm-gray-light border border-aura-mist opacity-40 cursor-not-allowed",
          isInteractive && !day.completed ? "hover:bg-aura-sage/10 active:scale-95" : "",
        ]
          .filter(Boolean)
          .join(" ")}
      >
        {day.completed ? (
          <Check size={14} strokeWidth={2.5} />
        ) : (
          <span className="text-xs font-medium">{day.dayNumber}</span>
        )}
      </button>

      {/* Today indicator dot */}
      {day.isToday && (
        <span className="w-1 h-1 rounded-full bg-aura-charcoal" aria-hidden="true" />
      )}
    </div>
  );
}
