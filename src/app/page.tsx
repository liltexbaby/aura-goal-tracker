export const dynamic = "force-dynamic";

import { getActiveGoal } from "@/server/goal-actions";
import { GoalSetupForm } from "@/components/goal/GoalSetupForm";
import { GoalCard } from "@/components/goal/GoalCard";
import { DashboardClient } from "@/components/goal/DashboardClient";
import { ResetGoalDialog } from "@/components/goal/ResetGoalDialog";
import { PageTransition } from "@/components/goal/PageTransition";
import { format } from "date-fns";

// ─────────────────────────────────────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────────────────────────────────────

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

function getSubheading(completedCount: number, targetCount: number): string {
  if (completedCount === 0) return "Your week is waiting. What will you do today?";
  if (completedCount >= targetCount) return "You've reached your goal this week. Well done.";
  return "Your intention is set. Keep coming back to it.";
}

// ─────────────────────────────────────────────────────────────────────────────
// Page
// ─────────────────────────────────────────────────────────────────────────────

export default async function HomePage() {
  const { goal, checkins } = await getActiveGoal();

  const completedCount = checkins.filter((c) => c.completed).length;
  const greeting = getGreeting();
  const today = format(new Date(), "EEEE, MMMM d");

  return (
    <main className="flex flex-col flex-1 min-h-screen bg-aura-cream">

      {/* ── Persistent header — never transitions ───────────────────────────── */}
      <header className="px-6 py-5 flex items-center justify-between max-w-2xl mx-auto w-full">
        <AuraLogo />
        {goal && <span className="text-xs text-aura-warm-gray">{today}</span>}
      </header>

      {/* ── Transitioning content ────────────────────────────────────────────
          PageTransition keys on "setup" vs "dashboard".
          When the RSC re-renders after goal creation, the key change triggers
          AnimatePresence to exit the setup view and enter the dashboard view.
      ─────────────────────────────────────────────────────────────────────── */}
      <PageTransition pageKey={goal ? "dashboard" : "setup"}>
        {goal ? (
          /* ── Dashboard ─────────────────────────────────────────────────── */
          <div className="flex-1 w-full max-w-2xl mx-auto px-6 pb-16 space-y-4">

            {/* Greeting */}
            <section className="pt-4 pb-6">
              <p className="text-xs uppercase tracking-widest text-aura-warm-gray mb-1">
                Weekly Goal Tracker
              </p>
              <h1
                className="font-serif text-3xl text-aura-charcoal leading-snug"
                style={{ fontFamily: "var(--font-serif)" }}
              >
                {greeting}.
              </h1>
              <p className="text-sm text-aura-warm-gray mt-2">
                {getSubheading(completedCount, goal.target_count)}
              </p>
            </section>

            <GoalCard goal={goal} />

            <DashboardClient goal={goal} initialCheckins={checkins} />

            <div className="flex justify-center pt-4">
              <ResetGoalDialog goal={goal} />
            </div>
          </div>
        ) : (
          /* ── Setup ─────────────────────────────────────────────────────── */
          <div className="flex-1 flex items-center justify-center px-6 py-12">
            <GoalSetupForm />
          </div>
        )}
      </PageTransition>

      {/* ── Persistent footer ────────────────────────────────────────────── */}
      <Footer />
    </main>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Shared layout components
// ─────────────────────────────────────────────────────────────────────────────

function AuraLogo() {
  return (
    <div className="flex items-center gap-2.5">
      <div className="w-7 h-7 rounded-full bg-aura-sage flex items-center justify-center">
        <span className="text-white text-xs font-medium">A</span>
      </div>
      <span
        className="font-serif text-lg text-aura-charcoal tracking-tight"
        style={{ fontFamily: "var(--font-serif)" }}
      >
        Aura
      </span>
    </div>
  );
}

function Footer() {
  return (
    <footer className="px-6 py-6 flex justify-center">
      <p className="text-[11px] text-aura-warm-gray-light">
        Aura · Weekly Wellness Goals · {new Date().getFullYear()}
      </p>
    </footer>
  );
}
