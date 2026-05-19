# Aura — Weekly Wellness Goal Tracker

A polished wellness goal tracker built for Aura. Set one intention for the week, track daily progress, and receive personalized insights and recommendations that adapt as you check in.

---

## Features

- **Weekly goal setting** — choose a wellness focus (mindfulness, sleep, movement, nutrition, breathwork, journaling) and write one clear intention
- **Daily check-in grid** — tap any past or present day to mark it complete; instant optimistic feedback
- **Live insights** — supportive, emotionally intelligent copy that updates the moment you check in (no page reload)
- **Adaptive recommendations** — personalized suggestions that shift based on your progress state
- **Progress ring** — visual arc that fills as the week progresses
- **Edit / reset goal** — adjust your title, target days, or start fresh at any time
- **Smooth page transitions** — animated fade between the goal setup and dashboard views
- **Demo mode** — works fully without Supabase credentials (uses in-memory demo data)

---

## Tech Stack

| Layer | Choice |
|---|---|
| Framework | Next.js 16 (App Router) |
| Styling | Tailwind CSS v4 |
| Animation | Framer Motion |
| Database | Supabase (Postgres) |
| Language | TypeScript |

---

## Project Structure

```
src/
  app/
    page.tsx          # Server Component — setup or dashboard
    layout.tsx        # Root layout with fonts + global styles
    globals.css       # Tailwind config + Aura design tokens
  components/goal/
    GoalSetupForm     # Goal creation form with staggered entrance
    GoalCard          # Active goal display card
    WeeklyProgress    # SVG arc progress ring
    DailyCheckInGrid  # 7-day check-in buttons
    DashboardClient   # Client wrapper — owns optimistic state + insight/rec animations
    InsightCard       # Animated supportive message
    RecommendationCard
    ResetGoalDialog   # Edit / reset modal with animated views
    PageTransition    # AnimatePresence wrapper for setup ↔ dashboard
  lib/goal-engine/    # Pure TypeScript — reusable in React Native
    types.ts
    progress.ts       # calculateWeeklyProgress, getRemainingDays, getRequiredPace
    insights.ts       # generateSupportiveInsight
    recommendations.ts
  lib/supabase/
    client.ts         # Browser client
    server.ts         # Server Component client (SSR cookies)
  server/
    goal-actions.ts   # Server Actions (create, toggle, update, reset)
```

---

## Local Setup

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment variables

Copy the example and fill in your Supabase credentials:

```bash
cp .env.local.example .env.local
```

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

> **No Supabase?** The app runs in demo mode automatically if these vars are missing.

### 3. Set up Supabase tables

Run the following SQL in your Supabase SQL editor:

```sql
create table public.weekly_goals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid,
  title text not null,
  category text not null,
  target_count int not null default 5,
  period_start date not null,
  period_end date not null,
  status text not null default 'active',
  created_at timestamptz default now()
);

create table public.goal_checkins (
  id uuid primary key default gen_random_uuid(),
  goal_id uuid references public.weekly_goals(id) on delete cascade,
  checkin_date date not null,
  completed boolean not null default false,
  mood text,
  note text,
  created_at timestamptz default now(),
  unique(goal_id, checkin_date)
);
```

### 4. Run the dev server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

---

## Deployment (Vercel)

1. Push to GitHub
2. Import the repo in [Vercel](https://vercel.com/new)
3. Add environment variables in the Vercel dashboard:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
4. Deploy

---

## Design Tokens

The Aura palette is defined in `src/app/globals.css` via Tailwind v4 `@theme`:

| Token | Value | Usage |
|---|---|---|
| `aura-cream` | `#FAF7F2` | Page background |
| `aura-beige` | `#F0EBE3` | Card backgrounds |
| `aura-mist` | `#E8E3DC` | Borders, subtle fills |
| `aura-sage` | `#7A8C6E` | Primary accent, completed states |
| `aura-charcoal` | `#2C2926` | Headings, primary text |
| `aura-warm-gray` | `#8C8580` | Body text, labels |
| `aura-blush` | `#D4A5A0` | Soft warning / reset states |
