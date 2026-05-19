"use client";

import { useEffect, useRef } from "react";
import type { WeeklyProgressData } from "@/lib/goal-engine/types";

interface WeeklyProgressProps {
  progress: WeeklyProgressData;
}

export function WeeklyProgress({ progress }: WeeklyProgressProps) {
  const { completedCount, targetCount, percentage, progressState } = progress;

  // SVG arc ring parameters
  const size = 120;
  const strokeWidth = 6;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (percentage / 100) * circumference;

  const circleRef = useRef<SVGCircleElement>(null);

  // Animate stroke on mount
  useEffect(() => {
    const circle = circleRef.current;
    if (!circle) return;
    circle.style.strokeDashoffset = String(circumference);
    const raf = requestAnimationFrame(() => {
      circle.style.transition = "stroke-dashoffset 1.2s cubic-bezier(0.4, 0, 0.2, 1)";
      circle.style.strokeDashoffset = String(offset);
    });
    return () => cancelAnimationFrame(raf);
  }, [circumference, offset]);

  const strokeColor =
    progressState === "completed"
      ? "#7A8C6E" // sage
      : progressState === "behind"
      ? "#C8BFB8" // muted warm gray
      : "#7A8C6E"; // sage default

  const statusLabel =
    progressState === "completed"
      ? "Complete ✦"
      : progressState === "behind"
      ? "Keep going"
      : progressState === "not_started"
      ? "Not started"
      : progressState === "expired"
      ? "Week ended"
      : "On track";

  return (
    <div
      className="rounded-[1.25rem] bg-white border border-aura-mist p-6 flex flex-col sm:flex-row items-center gap-6"
      style={{ boxShadow: "var(--shadow-card)" }}
    >
      {/* Progress Ring */}
      <div className="relative flex-shrink-0" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="-rotate-90">
          {/* Track */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="#EDE8E3"
            strokeWidth={strokeWidth}
          />
          {/* Progress arc */}
          <circle
            ref={circleRef}
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={strokeColor}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={circumference}
          />
        </svg>
        {/* Center label */}
        <div className="absolute inset-0 flex flex-col items-center justify-center rotate-0">
          <span className="text-2xl font-semibold text-aura-charcoal leading-none">
            {completedCount}
          </span>
          <span className="text-xs text-aura-warm-gray mt-0.5">/ {targetCount}</span>
        </div>
      </div>

      {/* Stats */}
      <div className="flex-1 text-center sm:text-left">
        <p
          className="font-serif text-xl text-aura-charcoal mb-1"
          style={{ fontFamily: "var(--font-serif)" }}
        >
          {percentage}% complete
        </p>
        <p className="text-sm text-aura-warm-gray mb-4">
          {completedCount === targetCount
            ? "You've reached your goal for the week."
            : completedCount === 0
            ? "Your first check-in will light this up."
            : `${targetCount - completedCount} more day${
                targetCount - completedCount !== 1 ? "s" : ""
              } to reach your goal.`}
        </p>

        {/* Status pill */}
        <span
          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium ${
            progressState === "completed"
              ? "bg-aura-sage/15 text-aura-sage"
              : progressState === "behind"
              ? "bg-aura-blush/40 text-aura-charcoal-soft"
              : "bg-aura-mist text-aura-charcoal-soft"
          }`}
        >
          {statusLabel}
        </span>

        {/* Remaining days */}
        {progress.remainingDays > 0 && progressState !== "completed" && (
          <p className="text-xs text-aura-warm-gray mt-3">
            {progress.remainingDays} day{progress.remainingDays !== 1 ? "s" : ""}{" "}
            remaining this week
            {progress.requiredPace > 1 && progress.requiredPace !== Infinity && (
              <span className="text-aura-warm-gray">
                {" "}
                · {Math.ceil(progress.requiredPace)} check-in
                {Math.ceil(progress.requiredPace) !== 1 ? "s" : ""} per day needed
              </span>
            )}
          </p>
        )}
      </div>
    </div>
  );
}
