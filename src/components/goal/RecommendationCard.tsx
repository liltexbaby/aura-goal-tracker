import {
  BookOpen,
  PenLine,
  Heart,
  Wind,
  Waves,
  Smile,
  Moon,
  Sparkles,
  Leaf,
  Activity,
  Star,
  Flower2,
  type LucideIcon,
} from "lucide-react";
import type { Recommendation } from "@/lib/goal-engine/types";

interface RecommendationCardProps {
  recommendation: Recommendation;
}

// Map string icon names to Lucide components
const ICON_MAP: Record<string, LucideIcon> = {
  BookOpen,
  PenLine,
  Heart,
  Wind,
  Waves,
  Smile,
  Moon,
  Sparkles,
  Leaf,
  Activity,
  Stars: Star,
  Flower2,
};

export function RecommendationCard({ recommendation }: RecommendationCardProps) {
  const Icon = ICON_MAP[recommendation.icon] ?? Sparkles;

  return (
    <div
      className="rounded-[1.25rem] bg-white border border-aura-mist p-5 flex gap-4 items-start group hover:border-aura-warm-gray-light transition-colors duration-200"
      style={{ boxShadow: "var(--shadow-card)" }}
    >
      {/* Icon */}
      <div className="flex-shrink-0 w-10 h-10 rounded-full bg-aura-beige flex items-center justify-center text-aura-charcoal-soft group-hover:bg-aura-sage/15 transition-colors duration-200">
        <Icon size={18} strokeWidth={1.5} />
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2 mb-1">
          <h3 className="text-sm font-medium text-aura-charcoal leading-tight">
            {recommendation.title}
          </h3>
          {recommendation.durationMinutes && (
            <span className="flex-shrink-0 text-xs text-aura-warm-gray bg-aura-mist rounded-full px-2 py-0.5">
              {recommendation.durationMinutes} min
            </span>
          )}
        </div>
        <p className="text-xs text-aura-warm-gray leading-relaxed mb-3">
          {recommendation.description}
        </p>
        <button className="text-xs font-medium text-aura-charcoal-soft underline underline-offset-2 decoration-aura-warm-gray-light hover:text-aura-sage hover:decoration-aura-sage transition-colors duration-150">
          {recommendation.actionLabel} →
        </button>
      </div>
    </div>
  );
}
