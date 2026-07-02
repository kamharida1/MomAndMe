# Gamification System

Mama & Me gamification motivates consistent healthy habits and family bonding through streaks, daily/weekly challenges, achievement badges, progress levels, and a points reward shop.

## UX Overview

### Information architecture

```
Home
 └── Rewards summary card → Gamification Hub
      ├── Level + XP bar + global streak
      ├── Daily check-in
      ├── Today's challenges (daily cadence)
      ├── This week's challenges (weekly cadence)
      ├── Badges gallery
      └── Reward shop
```

### Screens

| Screen | Route | Purpose |
|--------|-------|---------|
| Rewards hub | `/(app)/gamification` | Level, streaks, daily/weekly goals, navigation |
| Badges | `/(app)/gamification/badges` | Earned + locked achievement grid |
| Reward shop | `/(app)/gamification/rewards` | Spend points on perks |

### Interaction flows

**Daily check-in** — One tap awards base XP (+10) and extends the global engagement streak.

**Challenge logging** — Each challenge card supports incremental logging (`+1`) or “Mark done” (sets value to target). Completion triggers a celebration modal with XP, points, and any newly unlocked badges.

**Streaks** — Global streak increments when the user completes any gamified activity on consecutive local calendar days (respects `profiles.timezone`).

**Levels** — XP accumulates from check-ins, challenge completions, guidance items, and program days. Level titles progress from “New Beginning” (L1) to “Mama Legend” (L10).

**Rewards** — Spendable points (separate from XP) are earned alongside XP. Users redeem points for coach sessions, premium trials, cosmetic frames, and themes.

### Challenge catalog (seeded)

| Slug | Cadence | Focus | Target |
|------|---------|-------|--------|
| `daily-hydration` | Daily | Water intake | 8 glasses |
| `daily-walking` | Daily | Walking | 30 minutes |
| `daily-read-aloud` | Daily | Reading to child | 15 minutes |
| `daily-family-bond` | Daily | Family bonding | 20 minutes |
| `weekly-weight-wellness` | Weekly | Weight loss tracking | 3 logs/week |

Program-style multi-day challenges (postpartum fitness, etc.) continue to use `challenge_progress` and award XP via `program_day_complete` events.

---

## Database Schema

Migration: `supabase/migrations/017_gamification.sql`

### Extensions to `challenges`

| Column | Type | Description |
|--------|------|-------------|
| `cadence` | `challenge_cadence` | `program`, `daily`, or `weekly` |
| `metric` | `gamification_metric` | Tracks weight, water, walking, reading, bonding |
| `target_value` | `numeric` | Completion threshold |
| `target_unit` | `text` | glasses, minutes, logs, etc. |
| `xp_reward` | `int` | XP on period completion |
| `points_reward` | `int` | Points on period completion |

### Core tables

| Table | Purpose |
|-------|---------|
| `user_gamification_profiles` | XP, points, level, global streak |
| `user_streaks` | Per-key streaks (`global`, `metric:reading`, …) |
| `challenge_period_progress` | Daily/weekly progress per user + period |
| `achievement_badges` | Badge catalog + JSON criteria |
| `user_badges` | Earned badges |
| `gamification_level_definitions` | Level thresholds + titles |
| `rewards_catalog` | Redeemable rewards |
| `user_reward_redemptions` | Redemption history |
| `gamification_point_ledger` | Idempotent point transactions |

### Enums

- `challenge_cadence`, `gamification_metric`, `badge_tier`, `reward_type`, `gamification_event_type`
- Extended `challenge_category`: hydration, walking, reading, family_bonding, weight_management
- Extended `notification_type`: `gamification` (for future push)

---

## Backend Logic

### RPC: `record_gamification_activity`

Primary entry point for all gamification events.

```sql
SELECT record_gamification_activity(
  p_event_type := 'challenge_complete',
  p_challenge_slug := 'daily-hydration',
  p_value := 8,
  p_idempotency_key := 'daily-hydration:2025-06-27:8'
);
```

**Event types**

| Type | Use case |
|------|----------|
| `daily_check_in` | App open / hub check-in |
| `challenge_complete` | Daily/weekly goal met |
| `metric_log` | Generic metric increment |
| `program_day_complete` | Multi-day program day |
| `guidance_complete` | Daily guidance item done |
| `manual` | Admin / support adjustments |

**Processing steps**

1. Idempotency check via `gamification_point_ledger.idempotency_key`
2. Upsert `user_gamification_profiles`
3. Bump global streak (`user_streaks` + profile fields)
4. Update `challenge_period_progress` for daily/weekly slugs
5. Award XP + points on period completion
6. Recompute level via `xp_to_level()`
7. Evaluate badge criteria via `evaluate_user_badges()`
8. Return JSON result (XP, level, streak, badges, challenge state)

### RPC: `get_gamification_dashboard`

Returns profile, daily/weekly challenges with current period progress, badges (earned + locked), rewards, and streak rows.

### RPC: `redeem_gamification_reward`

Deducts points atomically and records redemption + ledger entry.

### Edge function: `gamification-record`

Thin HTTP wrapper around the RPCs for clients that prefer edge functions:

- `POST` — record activity
- `POST ?action=redeem` — redeem reward
- `GET ?action=dashboard` — dashboard snapshot

### Helper functions

- `user_local_date(user_id)` — today in user's timezone
- `user_week_period_key(user_id)` — ISO week key for weekly challenges
- `bump_user_streak(user_id, key, date)` — streak increment/reset logic
- `xp_to_level(xp)` — level title + next threshold

### Badge criteria (JSON)

```json
{ "type": "global_streak", "threshold": 7 }
{ "type": "level_reached", "level": 5 }
{ "type": "metric_streak", "metric": "reading", "threshold": 5 }
{ "type": "period_completions", "metric": "water_intake", "count": 7 }
```

---

## Client Integration

Feature module: `src/features/gamification/`

| File | Role |
|------|------|
| `api/gamification-api.ts` | RPC + edge wrappers |
| `hooks/useGamificationHub.ts` | Dashboard state, record/redeem |
| `components/gamification-components.tsx` | Hub UI primitives |
| `lib/levels.ts` | Offline level math |
| `lib/offline-gamification.ts` | Fallback when remote disabled |

### Environment

```bash
EXPO_PUBLIC_GAMIFICATION_ENABLED=true   # default on unless set to 'false'
```

Requires Supabase URL + anon key (same as other synced features).

### Automation (migration 018)

| Feature | Mechanism |
|---------|-----------|
| Guidance XP | DB trigger on `daily_guidance_items.is_completed` |
| Weekly weight sync | DB trigger on `weight_logs` → `sync_weekly_weight_challenge()` |
| Streak reminders | `schedule_streak_risk_notifications()` at 6pm user-local |

**Streak reminder cron** — deploy edge function and schedule hourly:

```bash
supabase functions deploy gamification-streak-reminder
```

In Supabase Dashboard → Edge Functions → Cron, add:

- Schedule: `0 * * * *` (every hour)
- Function: `gamification-streak-reminder`
- Header: `x-cron-secret: <CRON_SECRET>` (set in function secrets)

---

## Deploy

```bash
npx supabase db push
supabase functions deploy gamification-record
```

---

## Future enhancements

- ~~Auto-award `guidance_complete` from daily guidance item toggles~~ (018 trigger + client celebration)
- ~~Auto-sync weekly weight challenge from `weight_logs` count~~ (018 trigger + health-api sync)
- ~~Push notifications (`notification_type = gamification`) for streak risk~~ (018 `schedule_streak_risk_notifications` + edge cron)
- Sync local `challenge-store` program enrollments to `challenge_progress`
