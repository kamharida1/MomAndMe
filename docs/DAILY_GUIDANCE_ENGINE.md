# Daily Guidance Engine

Personalized daily recommendations for mothers and children. Each plan contains **8 items** — 4 for mom, 4 for baby — generated once per user/child/calendar day.

## Database schema

### `guidance_content_catalog`
Curated content library (admin-seeded, read-only for users).

| Column | Purpose |
|--------|---------|
| `audience` | `mother` \| `child` |
| `mother_category` | `health_tip`, `exercise`, `nutrition`, `mental_health` |
| `child_category` | `development`, `bonding`, `educational`, `health_reminder` |
| `life_stage` | Child stage filter (child items) |
| `weeks_postpartum_min/max` | Mother stage filter |
| `priority` | Base ranking 0–100 |
| `tags` | Goal/behavior matching (`breastfeeding`, `mindfulness`, etc.) |

### `daily_guidance_plans`
One row per `(user_id, child_id, guidance_date)`.

Stores `context_snapshot` (life stage, mood, goals used) and `notification_scheduled_at`.

### `daily_guidance_items`
Eight items per plan with completion tracking (`is_completed`, `completed_at`).

Unique constraint: one item per category per plan.

### Migration
`supabase/migrations/016_daily_guidance.sql`

## Recommendation algorithm

Implemented in:
- `supabase/functions/generate-daily-guidance/algorithm.ts` (server)
- `src/features/guidance/lib/recommendation-engine.ts` (client offline fallback)

### Inputs (context)
- Child life stage (from `birth_date`)
- Weeks postpartum (from `mothers` or `profiles.delivery_date`)
- Breastfeeding status
- Onboarding goals
- Recent mood/energy (`weight_logs`)
- Upcoming milestones
- Catalog slugs used in last 14 days (anti-repeat)
- Premium tier (gates `is_premium` catalog items)

### Scoring (per catalog item)
```
score = priority
      + stage_match_boost
      + postpartum_range_boost (mother)
      + goal_tag_boost
      + mood_boost (mental_health when mood ≤ 3)
      + energy_boost (lighter exercise when energy ≤ 2)
      - repeat_penalty (if shown in last 14 days)
      - premium_penalty (if not subscribed)
      + day_of_year_rotation (deterministic variety)
```

### Selection
For each of the 8 categories, pick the highest-scoring catalog item independently.

### Generation flow
1. Client calls `generate-daily-guidance` edge function on app open
2. If plan exists for today → return cached
3. Else score catalog → insert plan + 8 items → schedule notification

## Notification strategy

| Trigger | Channel | Timing | Content |
|---------|---------|--------|---------|
| **Morning digest** | `in_app` (+ push via existing delivery) | 8:00 AM user timezone | "Your daily guidance for {child}" + top mom & baby items |
| **Lazy generation** | In-app card on Home | On first open | No push wait — plan visible immediately |
| **Completion** | None (v1) | — | User marks items done in `daily-guidance` screen |

### Scheduling rules
- `notifications.type = daily_guidance`
- `scheduled_for` = next 8 AM in `profiles.timezone`
- `sent_at` set immediately if generated after 8 AM
- Idempotent: `notification_scheduled_at` on plan prevents duplicate scheduling
- Respects user pref `dailyTips` (client suppresses push display when disabled)

### Future (P2)
- 6 PM re-engagement if 0 items completed
- Staggered category nudges (exercise 10 AM, bonding 2 PM)
- A/B test digest copy

## Deploy

```bash
supabase db push
supabase functions deploy generate-daily-guidance
```

## App surfaces
- **Home** — `DailyGuidanceSummaryCard` → full plan
- **`/(app)/daily-guidance`** — 8-item checklist with completion
- **Offline** — local catalog + same algorithm when API unavailable
