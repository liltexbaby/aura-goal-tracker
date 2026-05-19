"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { toLocalDateString } from "@/lib/goal-engine/progress";
import type {
  WeeklyGoal,
  GoalCheckin,
  GoalCategory,
  ActionResult,
} from "@/lib/goal-engine/types";

// ─────────────────────────────────────────────────────────────────────────────
// Demo / fallback data
// ─────────────────────────────────────────────────────────────────────────────

// Hardcoded temporary demo user ID
const DEMO_USER_ID = "00000000-0000-0000-0000-000000000001";

function getWeekBounds(today = new Date()): { start: string; end: string } {
  const day = today.getDay(); // 0=Sun, 1=Mon...
  const diffToMonday = day === 0 ? -6 : 1 - day;
  const monday = new Date(today);
  monday.setDate(today.getDate() + diffToMonday);
  const sunday = new Date(monday);
  sunday.setDate(monday.getDate() + 6);
  return {
    start: toLocalDateString(monday),
    end: toLocalDateString(sunday),
  };
}

function buildDemoGoal(): WeeklyGoal {
  const { start, end } = getWeekBounds();
  return {
    id: "demo-goal-001",
    user_id: DEMO_USER_ID,
    title: "Meditate for 10 minutes each morning",
    category: "mindfulness",
    target_count: 5,
    period_start: start,
    period_end: end,
    status: "active",
    created_at: new Date().toISOString(),
  };
}

function buildDemoCheckins(goalId: string): GoalCheckin[] {
  const today = new Date();
  const { start } = getWeekBounds(today);
  const checkins: GoalCheckin[] = [];

  // Simulate 2 completed check-ins earlier in the week
  for (let i = 0; i < 2; i++) {
    const d = new Date(start);
    d.setDate(d.getDate() + i);
    const dateStr = toLocalDateString(d);
    if (dateStr < toLocalDateString(today) || dateStr === toLocalDateString(today)) {
      checkins.push({
        id: `demo-checkin-00${i + 1}`,
        goal_id: goalId,
        checkin_date: dateStr,
        completed: true,
        mood: i === 0 ? "good" : "great",
        note: null,
        created_at: new Date().toISOString(),
      });
    }
  }
  return checkins;
}

// ─────────────────────────────────────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────────────────────────────────────

function hasSupabaseConfig(): boolean {
  return (
    !!process.env.NEXT_PUBLIC_SUPABASE_URL &&
    !!process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Read actions
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Fetches the active weekly goal for the demo user.
 * Falls back to demo data if Supabase is not configured or query fails.
 */
export async function getActiveGoal(): Promise<{
  goal: WeeklyGoal | null;
  checkins: GoalCheckin[];
}> {
  if (!hasSupabaseConfig()) {
    const goal = buildDemoGoal();
    return { goal, checkins: buildDemoCheckins(goal.id) };
  }

  try {
    const supabase = await createClient();
    const today = toLocalDateString(new Date());

    const { data: goals, error: goalError } = await supabase
      .from("weekly_goals")
      .select("*")
      .eq("user_id", DEMO_USER_ID)
      .eq("status", "active")
      .lte("period_start", today)
      .gte("period_end", today)
      .order("created_at", { ascending: false })
      .limit(1);

    if (goalError || !goals || goals.length === 0) {
      return { goal: null, checkins: [] };
    }

    const goal = goals[0] as WeeklyGoal;

    const { data: checkins, error: checkinsError } = await supabase
      .from("goal_checkins")
      .select("*")
      .eq("goal_id", goal.id)
      .order("checkin_date", { ascending: true });

    if (checkinsError) {
      return { goal, checkins: [] };
    }

    return { goal, checkins: (checkins ?? []) as GoalCheckin[] };
  } catch {
    const goal = buildDemoGoal();
    return { goal, checkins: buildDemoCheckins(goal.id) };
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// Write actions
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Creates a new weekly goal. Called from GoalSetupForm via useActionState.
 */
export async function createGoal(
  _prevState: ActionResult<WeeklyGoal>,
  formData: FormData
): Promise<ActionResult<WeeklyGoal>> {
  const title = formData.get("title") as string;
  const category = formData.get("category") as GoalCategory;
  const targetCount = Number(formData.get("targetCount") ?? 5);

  if (!title?.trim()) {
    return { success: false, error: "Please describe your goal." };
  }
  if (!category) {
    return { success: false, error: "Please choose a category." };
  }
  if (targetCount < 1 || targetCount > 7) {
    return { success: false, error: "Target must be between 1 and 7 days." };
  }

  if (!hasSupabaseConfig()) {
    // Demo mode — just revalidate and return success
    revalidatePath("/");
    return { success: true };
  }

  try {
    const supabase = await createClient();
    const { start, end } = getWeekBounds();

    // Deactivate any existing active goal for this user this week
    await supabase
      .from("weekly_goals")
      .update({ status: "reset" })
      .eq("user_id", DEMO_USER_ID)
      .eq("status", "active");

    const { data, error } = await supabase
      .from("weekly_goals")
      .insert({
        user_id: DEMO_USER_ID,
        title: title.trim(),
        category,
        target_count: targetCount,
        period_start: start,
        period_end: end,
        status: "active",
      })
      .select()
      .single();

    if (error) {
      return { success: false, error: "Unable to save your goal. Please try again." };
    }

    revalidatePath("/");
    return { success: true, data: data as WeeklyGoal };
  } catch {
    return { success: false, error: "Something went wrong. Please try again." };
  }
}

/**
 * Toggles a daily check-in on/off.
 * Uses optimistic updates on the client; this is the server confirmation.
 */
export async function toggleCheckin(
  goalId: string,
  date: string,
  completed: boolean
): Promise<ActionResult> {
  if (!hasSupabaseConfig()) {
    revalidatePath("/");
    return { success: true };
  }

  try {
    const supabase = await createClient();

    // Upsert the check-in record
    const { error } = await supabase.from("goal_checkins").upsert(
      {
        goal_id: goalId,
        checkin_date: date,
        completed,
      },
      { onConflict: "goal_id,checkin_date" }
    );

    if (error) {
      return { success: false, error: "Unable to save check-in." };
    }

    // Auto-complete the goal if target reached
    const { data: allCheckins } = await supabase
      .from("goal_checkins")
      .select("completed")
      .eq("goal_id", goalId)
      .eq("completed", true);

    const { data: goal } = await supabase
      .from("weekly_goals")
      .select("target_count")
      .eq("id", goalId)
      .single();

    if (goal && allCheckins && allCheckins.length >= goal.target_count) {
      await supabase
        .from("weekly_goals")
        .update({ status: "completed" })
        .eq("id", goalId);
    }

    revalidatePath("/");
    return { success: true };
  } catch {
    return { success: false, error: "Something went wrong." };
  }
}

/**
 * Updates the goal title and/or target count.
 */
export async function updateGoal(
  _prevState: ActionResult,
  formData: FormData
): Promise<ActionResult> {
  const goalId = formData.get("goalId") as string;
  const title = formData.get("title") as string;
  const targetCount = Number(formData.get("targetCount"));

  if (!goalId) return { success: false, error: "Goal not found." };

  if (!hasSupabaseConfig()) {
    revalidatePath("/");
    return { success: true };
  }

  try {
    const supabase = await createClient();
    const updates: Record<string, unknown> = {};
    if (title?.trim()) updates.title = title.trim();
    if (targetCount >= 1 && targetCount <= 7) updates.target_count = targetCount;

    const { error } = await supabase
      .from("weekly_goals")
      .update(updates)
      .eq("id", goalId);

    if (error) return { success: false, error: "Unable to update goal." };

    revalidatePath("/");
    return { success: true };
  } catch {
    return { success: false, error: "Something went wrong." };
  }
}

/**
 * Resets the active goal — sets status to 'reset' and removes check-ins.
 */
export async function resetGoal(goalId: string): Promise<ActionResult> {
  if (!hasSupabaseConfig()) {
    revalidatePath("/");
    return { success: true };
  }

  try {
    const supabase = await createClient();

    await supabase.from("goal_checkins").delete().eq("goal_id", goalId);
    await supabase
      .from("weekly_goals")
      .update({ status: "reset" })
      .eq("id", goalId);

    revalidatePath("/");
    return { success: true };
  } catch {
    return { success: false, error: "Unable to reset goal." };
  }
}
