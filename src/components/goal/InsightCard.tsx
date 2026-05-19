import type { SupportiveInsight } from "@/lib/goal-engine/types";

interface InsightCardProps {
  insight: SupportiveInsight;
}

const TONE_STYLES: Record<
  SupportiveInsight["tone"],
  { border: string; accent: string; icon: string }
> = {
  encouraging: {
    border: "border-aura-sage/30",
    accent: "bg-aura-sage/10",
    icon: "✦",
  },
  celebratory: {
    border: "border-aura-blush",
    accent: "bg-aura-blush/30",
    icon: "◎",
  },
  gentle: {
    border: "border-aura-warm-gray-light/60",
    accent: "bg-aura-beige",
    icon: "·",
  },
  grounding: {
    border: "border-aura-sage/20",
    accent: "bg-aura-cream",
    icon: "◈",
  },
};

export function InsightCard({ insight }: InsightCardProps) {
  const style = TONE_STYLES[insight.tone];

  return (
    <div
      className={`rounded-[1.25rem] border-l-4 ${style.border} bg-white p-6`}
      style={{ boxShadow: "var(--shadow-card)" }}
    >
      <div className="flex gap-4">
        {/* Decorative accent */}
        <div
          className={`flex-shrink-0 w-8 h-8 rounded-full ${style.accent} flex items-center justify-center text-aura-warm-gray text-lg`}
        >
          {style.icon}
        </div>

        {/* Message */}
        <div>
          <p
            className="text-xs uppercase tracking-widest text-aura-warm-gray mb-2"
            aria-hidden="true"
          >
            Your Insight
          </p>
          <p
            className="font-serif italic text-aura-charcoal text-base leading-relaxed"
            style={{ fontFamily: "var(--font-serif)" }}
          >
            &ldquo;{insight.message}&rdquo;
          </p>
        </div>
      </div>
    </div>
  );
}
