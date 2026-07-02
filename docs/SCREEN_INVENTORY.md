# Mama & Me — Screen Inventory (Reference)

> **How to use this document**
> Before implementing any screen, read its section below in full. Implement the entire screen (layout, components, mock data, all states). User reviews and tests in Expo Go before moving to the next screen.
>
> **Status legend:** `[ ]` Not started · `[~]` In progress · `[x]` Done & reviewed
>
> **Last updated:** 2026-06-27

---

## Table of contents

1. [Onboarding (1.1–1.6)](#1-onboarding)
2. [Authentication (2.1–2.5)](#2-authentication)
3. [Dashboard (3.1–3.3)](#3-dashboard-home)
4. [Child Profile (4.1–4.7)](#4-child-profile)
5. [Growth Tracking (5.1–5.3)](#5-growth-tracking)
6. [Vaccinations (6.1–6.3)](#6-vaccinations)
7. [AI Coach (7.1–7.4)](#7-ai-coach)
8. [Challenges (8.1–8.4)](#8-challenges)
9. [Nutrition (9.1–9.4)](#9-nutrition)
10. [Community (10.1–10.4)](#10-community)
11. [Premium (11.1–11.4)](#11-premium)
12. [Settings (12.1–12.7)](#12-settings)
13. [Cross-cutting (C.1–C.6)](#cross-cutting-screens)
14. [Build order & current app status](#build-order--current-app-status)

---

## 1. Onboarding

### 1.1 Welcome / Value Proposition `[x]`
**Route:** `/(auth)/welcome`

**Purpose:** Communicate the app’s promise and motivate signup.

**UI layout:**
- Full-screen hero with animated ambient background
- Center: pulsing logo badge, app name, rotating taglines
- Feature pills row (Milestones, Postpartum care, AI coach)
- Bottom: primary CTA + secondary outline CTA

**Components:** `AmbientBackground`, `LogoBadge`, `RotatingTagline`, `FeaturePill`, `Button`, `Link`, `AnimatedScreen`

**User actions:**
- Tap **Get Started** → Sign Up
- Tap **I already have an account** → Sign In

**States:** Loading (assets), Ready, Reduced motion (static fallback)

**Empty states:** N/A

**Error states:** Network unavailable → retry banner; animation disabled on low power mode

**Mock data:** `TAGLINES[]`, `FEATURES[]` from welcome screen constants

---

### 1.2 Onboarding Overview `[x]`
**Route:** `/(onboarding)/index` (enhance existing)

**Purpose:** Set expectations for the 3–4 step setup flow.

**UI layout:**
- Top: progress bar “Step 1 of 4”
- Title + subtitle
- 3 illustrated step cards (Track baby, Recover & thrive, AI coach)
- Bottom: **Continue** CTA

**Components:** `ProgressBar`, `StepCard`, `Heading`, `BodyText`, `Button`, `Stagger`

**User actions:** Continue → Mother Profile or Add Child; Back (if stack allows)

**States:** Default, Loading (prefetch next step)

**Empty states:** N/A

**Error states:** Session expired → redirect Sign In

**Mock data:** `ONBOARDING_STEPS[]` with emoji, title, description

---

### 1.3 Mother Profile Setup `[x]`
**Route:** `/(onboarding)/mother-profile` (new)

**Purpose:** Capture postpartum context for personalized guidance.

**UI layout:**
- Scroll form
- Fields: delivery type (segmented), delivery date, breastfeeding status, weeks postpartum
- Optional: height, pre-pregnancy weight
- Continue + Skip for now

**Components:** `DatePicker`, `SegmentedControl`, `Select`, `NumericInput`, `InfoTooltip`, `Button`

**User actions:** Select options; Continue; Skip

**States:** Default, Validating, Submitting, Success

**Empty states:** N/A (fields optional except delivery date recommended)

**Error states:** Inline validation; save failed → toast + retry

**Mock data:** Pre-fill from `mothers` table or empty form defaults

---

### 1.4 Add Child `[x]`
**Route:** `/(onboarding)/add-child`

**Purpose:** Create the primary child profile.

**UI layout:**
- Title + subtitle
- Fields: name, birth date (YYYY-MM-DD), optional gender, birth stats
- Optional: photo picker / avatar
- Continue + Skip for now

**Components:** `AvatarPicker`, `TextInput`, `DatePicker`, `GenderSelector`, `NumericInput`, `Button`

**User actions:** Add photo; fill fields; Continue; Skip

**States:** Default, Photo uploading, Submitting

**Empty states:** No photo → initials placeholder avatar

**Error states:** Name required; future birth date blocked; upload failed

**Mock data:** Empty form; demo child “Aria”, birth `2026-01-15`

---

### 1.5 Goals & Preferences `[x]`
**Route:** `/(onboarding)/preferences`

**Purpose:** Tailor home feed, tips, and coach tone.

**UI layout:**
- Multi-select goal cards (6 goals)
- Optional notification opt-in toggle
- **Start My Journey** CTA

**Components:** `SelectableCard`, `Chip`, `Toggle`, `Button`

**User actions:** Toggle goals; enable notifications; finish onboarding

**States:** None selected (warn or allow), Submitting, Success → Dashboard

**Empty states:** “Select at least one priority to personalize your feed”

**Error states:** Save failed; offline → queue + sync message

**Mock data:** `GOALS[]` — Postpartum recovery, Baby development, Nutrition, Exercise, Mental wellbeing, Community

---

### 1.6 Permissions Primer `[x]`
**Route:** `/(onboarding)/permissions` (new)

**Purpose:** Explain and request notifications, camera, optional health data.

**UI layout:**
- 3 permission cards with icon, title, rationale
- Allow / Not now per card
- Continue to app

**Components:** `PermissionCard`, `Button`, system permission dialogs

**User actions:** Grant notifications; grant camera; skip each; Continue

**States:** Granted, Denied, Not determined per permission

**Empty states:** N/A

**Error states:** Denied → link to open iOS Settings

**Mock data:** Static copy per permission type

---

## 2. Authentication

### 2.1 Sign In `[x]`
**Route:** `/(auth)/sign-in`

**Purpose:** Returning user access.

**UI layout:** Header, email + password, Forgot password link, Sign In CTA, Create account link

**Components:** `TextInput`, `Button`, `Link`, `KeyboardAvoidingView`, `MotionView`

**User actions:** Sign in; forgot password; create account

**States:** Default, Loading, Success → Dashboard or Onboarding

**Empty states:** N/A

**Error states:** Invalid credentials; network error; email not verified

**Mock data:** Demo: `demo@mamaandme.app` / password field (dev only banner)

---

### 2.2 Sign Up `[x]`
**Route:** `/(auth)/sign-up`

**Purpose:** New account creation.

**UI layout:** Full name, email, password, terms checkbox, Create Account CTA

**Components:** `TextInput`, `PasswordStrengthMeter`, `Checkbox`, `Button`

**User actions:** Register; sign in instead

**States:** Validating, Submitting, Awaiting verification

**Empty states:** N/A

**Error states:** Email taken; weak password; terms not accepted

**Mock data:** N/A (live Supabase or mock auth layer)

---

### 2.3 Forgot Password `[x]`
**Route:** `/(auth)/forgot-password`

**Purpose:** Initiate password reset.

**UI layout:** Email field, Send Reset Link, success confirmation

**Components:** `TextInput`, `Button`, `SuccessIllustration`

**User actions:** Send link; back to Sign In

**States:** Input, Sending, Sent

**Empty states:** N/A

**Error states:** Email not found; rate limited; network error

---

### 2.4 Email Verification `[x]`
**Route:** `/(auth)/verify-email` (new)

**Purpose:** Confirm email before full access.

**UI layout:** Illustration, “Check your inbox”, resend with cooldown, open mail app

**Components:** `Button`, `CountdownTimer`

**User actions:** Resend; open mail app; I’ve verified → refresh session

**States:** Pending, Verified, Expired link

**Empty states:** N/A

**Error states:** Resend failed

---

### 2.5 Reset Password (deep link) `[x]`
**Route:** `/(auth)/reset-password` (new)

**Purpose:** Set new password from email link.

**UI layout:** New password + confirm, strength meter, Update CTA

**Components:** `TextInput`, `PasswordStrengthMeter`, `Button`

**User actions:** Update password → Sign In

**States:** Validating, Submitting, Success, Invalid token

**Empty states:** N/A

**Error states:** Token expired; passwords don’t match; weak password

---

## 3. Dashboard (Home)

### 3.1 Home / Today `[x]`
**Route:** `/(app)/(tabs)/index`

**Purpose:** Daily command center.

**UI layout:**
- Greeting + child switcher
- Today’s tip card (PRO badge if gated)
- Baby age + Life stage stat cards
- Quick actions grid (4)
- Premium banner (if free)

**Components:** `ChildSwitcher`, `TipCard`, `StatCard`, `QuickActionGrid`, `PremiumBanner`, `PullToRefresh`, `Card`

**User actions:** Switch child; tap actions; read tip; upgrade; pull refresh

**States:** Loading skeleton, Loaded, Refreshing, Offline cached

**Empty states:** No child → Add child CTA; no tip → generic encouragement

**Error states:** Feed failed → retry; stale data indicator

**Mock data:** `childBirthDate`, `dailyTip`, `quickActions[]`, profile first name

---

### 3.2 Notifications Center `[x]`
**Route:** `/(app)/notifications` (new)

**Purpose:** In-app notification history.

**UI layout:** Grouped list (Today, Earlier), unread dots, swipe actions

**Components:** `NotificationRow`, `SwipeActions`, `Badge`, `EmptyIllustration`

**User actions:** Tap navigate; mark read; mark all read; delete

**States:** Loading, Loaded, All read

**Empty states:** “You’re all caught up” illustration

**Error states:** Load failed; optimistic rollback on mark-read fail

**Mock data:** `MOCK_NOTIFICATIONS[]` — milestone, vaccine reminder, community reply, coach tip

---

### 3.3 Daily Tasks / Checklist `[x]`
**Route:** `/(app)/daily-tasks` (new) or section on Home

**Purpose:** Today’s routines and one-off tasks.

**UI layout:** Date header, progress ring, pending/completed sections, FAB add

**Components:** `ProgressRing`, `TaskRow`, `Checkbox`, `FAB`, `SnoozeSheet`

**User actions:** Complete; snooze; skip; add/edit task

**States:** Loading, Active, All complete (celebration)

**Empty states:** “No tasks today” + Add routine CTA

**Error states:** Sync conflict; offline queue banner

**Mock data:** `MOCK_DAILY_TASKS[]` — feeding, tummy time, walk, check-in

---

## 4. Child Profile

### 4.1 Child Overview `[x]`
**Route:** `/(app)/(tabs)/child` (restructure) or `/(app)/child/[id]`

**Purpose:** Single-child hub.

**UI layout:** Hero (avatar, name, age), stage badge, activity timeline snippet, shortcuts row

**Components:** `ChildHeader`, `StageBadge`, `ActivityTimeline`, `ShortcutRow`, `ChildSwitcher`

**User actions:** Edit profile; switch child; navigate sub-areas; add child

**States:** Loading, Loaded, Multiple children

**Empty states:** No children → onboarding CTA

**Error states:** Child not found; timeline load failed

**Mock data:** Child “Aria”, 5 months, stage `infant`, recent feeds/sleeps

---

### 4.2 Edit Child Profile `[x]`
**Route:** `/(app)/child/edit` (new)

**Purpose:** Update child details.

**UI layout:** Form + avatar; Save; destructive delete/archive

**Components:** `AvatarPicker`, form fields, `ConfirmSheet`, `Button`

**User actions:** Save; change photo; archive/delete (confirm)

**States:** Dirty, Saving, Saved

**Empty states:** N/A

**Error states:** Validation; delete confirm required; save failed

---

### 4.3 Milestones `[x]`
**Route:** `/(app)/child/milestones` (new) or section on child tab

**Purpose:** Track developmental milestones.

**UI layout:** Filter tabs (All / Pending / Achieved), cards by category, progress bar

**Components:** `MilestoneCard`, `CategoryFilter`, `ProgressBar`, `CelebrateAnimation`

**User actions:** Mark achieved; add note/photo; skip; view detail

**States:** Loading, Filtered, Just achieved

**Empty states:** “No milestones for this stage” + upcoming preview

**Error states:** Upload failed; save failed

**Mock data:** From `getMilestonesForStage()` + completion states

---

### 4.4 Milestone Detail `[x]`
**Route:** `/(app)/child/milestones/[id]` (new)

**Purpose:** Deep dive on one milestone.

**UI layout:** Title, description, age range, tips, photo gallery, Log achievement CTA

**Components:** `Heading`, `TipList`, `PhotoGallery`, `Button`, `DatePicker`

**User actions:** Mark achieved with date; add photos; share

**States:** Pending, In progress, Achieved (read-only)

**Empty states:** No photos → “Capture the moment”

**Error states:** Photo upload failure

---

### 4.5 Routines `[x]`
**Route:** `/(app)/child/routines` (new)

**Purpose:** Recurring schedule templates.

**UI layout:** Routine cards (time, days, type), toggle active, FAB

**Components:** `RoutineCard`, `TimePicker`, `DayOfWeekPicker`, `Toggle`, `FAB`

**User actions:** CRUD routine; toggle active; set reminders

**States:** Loading, Active list, All inactive

**Empty states:** Suggested templates (Feeding, Bedtime)

**Error states:** Reminder permission denied; save failed

**Mock data:** Morning feed 7am, Nap 1pm, Bedtime 7:30pm

---

### 4.6 Feeding Log `[x]`
**Route:** `/(app)/child/feeding` (new)

**Purpose:** Log breast, bottle, solid feeds.

**UI layout:** Quick-log buttons, active timer banner, recent list, FAB

**Components:** `FeedTypeSelector`, `DurationTimer`, `AmountInput`, `LogList`

**User actions:** Start/stop timer; quick log; edit/delete

**States:** Timer running, Idle, Syncing

**Empty states:** “No feeds logged today”

**Error states:** Invalid duration; offline saved locally

**Mock data:** 3–5 sample feed entries today

---

### 4.7 Sleep Log `[x]`
**Route:** `/(app)/child/sleep` (new)

**Purpose:** Track sleep sessions.

**UI layout:** Active sleep banner, Start CTA, history list, weekly mini chart

**Components:** `SleepTimer`, `QualitySelector`, `SleepChart`, `LogRow`

**User actions:** Start/end sleep; log past session; view trends

**States:** Sleep in progress, Idle

**Empty states:** “Start tracking sleep to see patterns”

**Error states:** End before start; overlapping sessions warning

**Mock data:** Last night 9h, morning nap 1.5h

---

## 5. Growth Tracking

### 5.1 Growth Dashboard `[x]`
**Route:** `/(app)/child/growth` (new)

**Purpose:** Visualize growth over time with percentiles.

**UI layout:** Metric tabs, line chart + WHO bands, latest measurement card, FAB

**Components:** `LineChart`, `PercentileBand`, `MetricTab`, `MeasurementCard`, `FAB`

**User actions:** Switch metric; tap point; add measurement; export PDF (premium)

**States:** Loading, Loaded, Insufficient data (<2 points)

**Empty states:** “Add first measurement” illustration

**Error states:** Chart failed; percentiles unavailable → raw values only

**Mock data:** 6–8 weight points over 5 months with percentile labels

---

### 5.2 Add / Edit Measurement `[x]`
**Route:** `/(app)/child/growth/add` (new)

**Purpose:** Record growth data point.

**UI layout:** Date, weight/height/head (≥1 required), notes, Save

**Components:** `DatePicker`, `NumericInput`, `TextInput`, `Button`

**User actions:** Save; cancel; delete (edit mode)

**States:** Creating, Editing, Validating, Saving

**Empty states:** N/A

**Error states:** Duplicate date; out-of-range; save failed

---

### 5.3 Growth History `[x]`
**Route:** `/(app)/child/growth/history` (new)

**Purpose:** Tabular log of measurements.

**UI layout:** Sortable list, swipe edit/delete, date filter

**Components:** `LogRow`, `SwipeActions`, `DateRangeFilter`

**User actions:** Edit; delete; filter

**States:** Loading, Loaded, Empty

**Empty states:** Link to Add Measurement

**Error states:** Delete failed

---

## 6. Vaccinations

### 6.1 Vaccination Schedule `[x]`
**Route:** `/(app)/child/vaccinations` (new)

**Purpose:** Upcoming, completed, overdue vaccines.

**UI layout:** Timeline: Upcoming / Completed / Overdue; status filters; FAB

**Components:** `VaccineTimeline`, `StatusBadge`, `ReminderToggle`, `FAB`

**User actions:** Mark administered; reschedule; reminder; add custom

**States:** Loading, Due soon badge, All caught up

**Empty states:** “Generate schedule for [child]” CTA

**Error states:** Generation failed; reminder permission denied

**Mock data:** DTaP dose 2 upcoming, Hep B completed, MMR scheduled

---

### 6.2 Vaccine Detail / Record `[x]`
**Route:** `/(app)/child/vaccinations/[id]` (new)

**Purpose:** Record or view single vaccination.

**UI layout:** Name, dose, dates, provider, lot, notes, photo of card

**Components:** `DatePicker`, `TextInput`, `PhotoPicker`, `Button`

**User actions:** Mark done; edit; delete; export

**States:** Scheduled, Administered, Overdue

**Empty states:** N/A

**Error states:** Administered before scheduled warning; save failed

---

### 6.3 Vaccination Reminders Settings `[x]`
**Route:** `/(app)/child/vaccinations/reminders` (new)

**Purpose:** Configure reminder lead time and channels.

**UI layout:** Toggle, lead time select, push/email toggles

**Components:** `Toggle`, `Select`, `Button`

**User actions:** Save preferences

**States:** Default, Saving

**Empty states:** N/A

**Error states:** Notification permission required

---

## 7. AI Coach

### 7.1 Coach Home (Premium Gate) `[x]`
**Route:** `/(app)/(tabs)/coach` (free state)

**Purpose:** Introduce AI coach; convert free users.

**UI layout:** Centered hero, value bullets, sample questions, Unlock Premium

**Components:** `Heading`, `FeatureList`, `SampleQuestionChips`, `Button`

**User actions:** Upgrade; browse sample questions (teaser)

**States:** Free gated, Premium, Loading entitlement

**Empty states:** N/A

**Error states:** Subscription check failed

---

### 7.2 Conversation List `[x]`
**Route:** `/(app)/coach` (new, premium)

**Purpose:** Browse and resume sessions.

**UI layout:** Search, conversation rows, New chat FAB

**Components:** `SearchBar`, `ConversationRow`, `FAB`, `SwipeArchive`

**User actions:** Open chat; new; archive; search

**States:** Loading, Loaded, Searching

**Empty states:** Suggested prompts to start

**Error states:** Load sessions failed

**Mock data:** 3 conversations — “Sleep regression”, “Starting solids”, “Postpartum anxiety”

---

### 7.3 Coach Chat `[x]`
**Route:** `/(app)/(tabs)/coach` (premium) or `/(app)/coach/[sessionId]`

**Purpose:** Real-time parenting Q&A.

**UI layout:** Bubbles, typing indicator, child context chip, input + send, suggested replies

**Components:** `MessageBubble`, `TypingIndicator`, `ChildContextChip`, `TextInput`, `SuggestedReplies`

**User actions:** Send; tap suggestions; copy; report

**States:** Idle, Sending, Streaming, Error on message, Offline queue

**Empty states:** Welcome message with personalized opener

**Error states:** AI unavailable; rate limit; content filtered; retry on message

**Mock data:** `SAMPLE_MESSAGES[]` + mock streaming replies

---

### 7.4 Coach Session Settings `[x]`
**Route:** `/(app)/coach/[sessionId]/settings` (new)

**Purpose:** Tune coach per conversation.

**UI layout:** Child link, tone select, clear history

**Components:** `Select`, `Toggle`, `DestructiveButton`

**User actions:** Change settings; clear conversation

**States:** Default, Saving

**Empty states:** N/A

**Error states:** Save failed

---

## 8. Challenges

### 8.1 Challenge Catalog `[x]`
**Route:** `/(app)/challenges` (new)

**Purpose:** Discover fitness & wellness programs.

**UI layout:** Featured hero, filter chips, challenge card grid

**Components:** `ChallengeCard`, `FilterChip`, `PremiumLock`, `SearchBar`

**User actions:** Filter; open detail; start

**States:** Loading, Loaded, Filtered empty

**Empty states:** “No challenges match filters”

**Error states:** Catalog load failed

**Mock data:** From `EXERCISE_CHALLENGES` + seeded DB challenges

---

### 8.2 Challenge Detail `[x]`
**Route:** `/(app)/challenges/[id]` (new)

**Purpose:** Preview before enrolling.

**UI layout:** Cover, title, meta badges, day preview list, Start CTA

**Components:** `HeroImage`, `MetaBadges`, `DayPreviewList`, `Button`, `PremiumGate`

**User actions:** Start; share

**States:** Not enrolled, Active, Completed, Premium locked

**Empty states:** N/A

**Error states:** Enrollment failed

---

### 8.3 Active Challenge / Today’s Task `[x]`
**Route:** `/(app)/challenges/active` (new)

**Purpose:** Daily task completion.

**UI layout:** Day X of Y, streak, task card, complete CTA

**Components:** `ProgressBar`, `StreakBadge`, `TaskCard`, `CelebrationModal`

**User actions:** Complete day; skip; abandon; link exercise log

**States:** Pending, Completed today, Finished, Paused

**Empty states:** N/A when active

**Error states:** Sync failed

**Mock data:** Day 12/30, streak 5, today’s task text

---

### 8.4 Challenge Progress / History `[x]`
**Route:** `/(app)/challenges/progress` (new)

**Purpose:** Enrollments and streaks over time.

**UI layout:** Active / Completed tabs, progress rings, calendar heatmap

**Components:** `EnrollmentCard`, `CalendarHeatmap`, `TabBar`

**User actions:** Resume; view certificate; share

**States:** Loading, Has history, No history

**Empty states:** “Start your first challenge”

**Error states:** Load failed

---

## 9. Nutrition

### 9.1 Nutrition Hub `[x]`
**Route:** `/(app)/nutrition` (new) or section on Health tab

**Purpose:** Maternal + infant feeding guidance entry.

**UI layout:** Life-stage tabs, guide cards, meal plan CTA (premium)

**Components:** `TabBar`, `GuideCard`, `PremiumBanner`, `SearchBar`

**User actions:** Open guide; search; start meal plan

**States:** Loading, Loaded

**Empty states:** “Guides coming for your stage”

**Error states:** Content load failed

**Mock data:** `NUTRITION_GUIDES` filtered by stage

---

### 9.2 Nutrition Guide Detail `[x]`
**Route:** `/(app)/nutrition/[id]` (new)

**Purpose:** Deep article on foods, tips, recipes.

**UI layout:** Hero, markdown sections, food chips, related carousel, bookmark

**Components:** `MarkdownContent`, `FoodChip`, `BookmarkButton`, `RelatedCarousel`

**User actions:** Bookmark; share; open related

**States:** Loading, Loaded, Bookmarked

**Empty states:** N/A

**Error states:** Offline → cached copy

---

### 9.3 Meal Plan (Premium) `[x]`
**Route:** `/(app)/nutrition/meal-plan` (new)

**Purpose:** Personalized weekly meal plan.

**UI layout:** Week picker, day meal cards, grocery list toggle

**Components:** `WeekPicker`, `MealCard`, `GroceryList`, `SwapSheet`

**User actions:** Swap meal; grocery list; mark cooked

**States:** Generating, Loaded, Premium required

**Empty states:** “Generate your first plan” wizard

**Error states:** Generation failed; premium expired

**Mock data:** 7-day postpartum meal plan sample

---

### 9.4 Food / Symptom Log `[x]`
**Route:** `/(app)/nutrition/log` (new)

**Purpose:** Track food, hydration, supplements.

**UI layout:** Quick log grid, daily summary, insights (premium)

**Components:** `QuickLogGrid`, `SummaryCard`, `InsightCard`

**User actions:** Log item; view trends

**States:** Today empty, Has logs

**Empty states:** “Log what you ate today”

**Error states:** Save failed

---

## 10. Community

### 10.1 Community Feed `[x]`
**Route:** `/(app)/(tabs)/community`

**Purpose:** Peer support feed.

**UI layout:** Category chips, post cards, FAB create

**Components:** `CategoryChip`, `PostCard`, `FAB`, `PullToRefresh`, `InfiniteScroll`

**User actions:** Filter; like; open post; create; report

**States:** Loading, Loaded, Refreshing, End of feed

**Empty states:** “Be the first in [category]”

**Error states:** Feed failed; moderation block

**Mock data:** `SAMPLE_POSTS[]`

---

### 10.2 Post Detail `[x]`
**Route:** `/(app)/community/[postId]` (new)

**Purpose:** Full thread with comments.

**UI layout:** Post, comment list, pinned input

**Components:** `PostHeader`, `CommentRow`, `CommentInput`, `LikeButton`, `ReportMenu`

**User actions:** Comment; like; reply; report

**States:** Loading, Loaded, Posting

**Empty states:** “No comments yet”

**Error states:** Comment failed; post deleted

**Mock data:** Post + 4–6 comments thread

---

### 10.3 Create Post `[x]`
**Route:** `/(app)/community/create` (new)

**Purpose:** Share question or experience.

**UI layout:** Category, anonymous toggle, textarea + char count, optional photo

**Components:** `CategoryPicker`, `Toggle`, `TextArea`, `CharCounter`, `PhotoPicker`

**User actions:** Post; save draft; discard

**States:** Draft, Validating, Submitting, Moderation pending

**Empty states:** Placeholder prompts

**Error states:** Too long; rejected; network error

---

### 10.4 My Community Activity `[x]`
**Route:** `/(app)/community/me` (new)

**Purpose:** User’s posts, comments, saved.

**UI layout:** Tabs: Posts / Comments / Saved

**Components:** `TabBar`, `PostCard`, `CommentRow`

**User actions:** Edit/delete post; unsave

**States:** Loading, Empty per tab

**Empty states:** “You haven’t posted yet”

**Error states:** Load failed

---

## 11. Premium

### 11.1 Paywall `[x]`
**Route:** `/(app)/paywall`

**Purpose:** Convert to paid.

**UI layout:** Hero, feature checklist, annual card, monthly, restore, legal links

**Components:** `FeatureChecklist`, `PlanCard`, `Button`, `LegalLinks`

**User actions:** Subscribe; restore; close

**States:** Loading offerings, Purchasing, Success, Already subscribed

**Empty states:** N/A

**Error states:** Store unavailable; cancelled; validation failed

**Mock data:** `FEATURES[]`, prices $59.99/yr, $9.99/mo

---

### 11.2 Plan Comparison `[x]`
**Route:** `/(app)/paywall/compare` (new)

**Purpose:** Free vs Premium vs Family.

**UI layout:** 3-column table, sticky CTA

**Components:** `ComparisonTable`, `Button`, `FeatureRow`

**User actions:** Select plan; upgrade

**States:** Default

**Empty states:** N/A

**Error states:** N/A

---

### 11.3 Manage Subscription `[x]`
**Route:** `/(app)/subscription` (new)

**Purpose:** Current plan and renewal.

**UI layout:** Plan badge, renewal date, benefits, Manage in App Store

**Components:** `PlanBadge`, `MetaList`, `Button`

**User actions:** Open store management; contact support

**States:** Active, Grace period, Expired, Free

**Empty states:** Free → link Paywall

**Error states:** Entitlement sync failed

---

### 11.4 Family Sharing `[x]`
**Route:** `/(app)/subscription/family` (new)

**Purpose:** Invite co-parent/caregiver.

**UI layout:** Invite email, pending invites, member list

**Components:** `InviteForm`, `MemberRow`, `PendingInviteRow`

**User actions:** Send invite; revoke; remove

**States:** Solo, Pending, Full (max seats)

**Empty states:** “Invite your partner”

**Error states:** Invite failed; seat limit

**Mock data:** 1 pending invite, 1 active member

---

## 12. Settings

### 12.1 Settings Hub `[x]`
**Route:** `/(app)/settings`

**Purpose:** Central settings navigation.

**UI layout:** Grouped sections: Account, Preferences, Support, Legal, Sign out

**Components:** `SettingsSection`, `SettingsRow`, `Avatar`, `Chevron`

**User actions:** Navigate sub-screens; sign out

**States:** Loaded

**Empty states:** N/A

**Error states:** Profile load failed

**Note:** Settings gear icon on Home header (`HeaderActions` ⚙️) links to `/(app)/settings`.

---

### 12.2 Edit Profile `[x]`
**Route:** `/(app)/settings/profile` (new)

**Purpose:** Update name, email, avatar, dates.

**UI layout:** Avatar, form, Save

**Components:** `AvatarPicker`, `TextInput`, `DatePicker`, `Button`

**User actions:** Save; change password link

**States:** Dirty, Saving

**Empty states:** N/A

**Error states:** Email verification required; upload failed

---

### 12.3 Appearance `[x]`
**Route:** `/(app)/settings/appearance`

**Purpose:** Theme selection.

**UI layout:** Light / Dark / System segments, preview card

**Components:** `SegmentedControl`, `ThemePreviewCard`, `Button`

**User actions:** Select theme (instant)

**States:** Light, Dark, System

**Empty states:** N/A

**Error states:** N/A

---

### 12.4 Notification Preferences `[x]`
**Route:** `/(app)/settings/notifications` (new)

**Purpose:** Granular notification toggles.

**UI layout:** Toggles per type, quiet hours time picker

**Components:** `Toggle`, `SettingsSection`, `TimePicker`

**User actions:** Toggle; set quiet hours

**States:** Saving, Synced

**Empty states:** N/A

**Error states:** System notifications disabled → open Settings link

---

### 12.5 Privacy & Data `[x]`
**Route:** `/(app)/settings/privacy` (new)

**Purpose:** Export, delete account, analytics opt-out.

**UI layout:** Export button, delete account, toggles, policy links

**Components:** `DestructiveButton`, `Button`, `Toggle`, `Link`

**User actions:** Export; delete (confirm); opt out analytics

**States:** Export pending, Confirm delete

**Empty states:** N/A

**Error states:** Export failed; delete blocked (active subscription)

---

### 12.6 Help & Support `[x]`
**Route:** `/(app)/settings/help` (new)

**Purpose:** FAQ, contact, feedback.

**UI layout:** Searchable FAQ accordion, contact, feedback form, version

**Components:** `Accordion`, `Button`, `TextInput`, `VersionLabel`

**User actions:** Search FAQ; email support; submit feedback

**States:** Loading FAQ

**Empty states:** No search results

**Error states:** Feedback submit failed

---

### 12.7 Mother Health (My Health tab) `[x]`
**Route:** `/(app)/(tabs)/health`

**Purpose:** Postpartum recovery dashboard.

**UI layout:** Check-in card, sliders, nutrition guides, challenges, weight sparkline

**Components:** `CheckInCard`, `SliderGroup`, `GuideCard`, `ChallengeCard`, `WeightSparkline`, `Button`

**User actions:** Log health; start challenge; open guides

**States:** Check-in done, Pending, Loading

**Empty states:** “Log your first check-in”

**Error states:** Save failed; offline queue

**Mock data:** `NUTRITION_GUIDES`, `EXERCISE_CHALLENGES`, check-in placeholders

---

## Cross-cutting screens

### C.1 Splash `[x]`
**Route:** app launch / `app/index` loading state

**Purpose:** Brand moment while session resolves.

**UI layout:** Centered logo, subtle animation, no interaction

**Components:** `LogoBadge`, `AnimatedScreen`

**States:** Resolving auth → redirect welcome / onboarding / tabs

**Empty/Error:** Timeout → offline welcome with retry

---

### C.2 Offline Banner `[x]`
**Purpose:** Global connectivity indicator (not full screen).

**Components:** `OfflineBanner` in root layout

**States:** Online hidden, Offline visible, Reconnected toast

---

### C.3 Force Update `[x]`
**Route:** `/(system)/force-update` (new)

**Purpose:** Block outdated app versions.

**UI layout:** Message, App Store CTA

**States:** Required update, Optional update (dismiss)

---

### C.4 Maintenance `[x]`
**Route:** `/(system)/maintenance` (new)

**Purpose:** Server downtime.

**UI layout:** Illustration, message, retry

**States:** Maintenance active

---

### C.5 404 Not Found `[x]`
**Route:** `+not-found`

**Purpose:** Invalid deep links.

**States:** Default with link home

---

### C.6 Child Switcher Modal `[x]`
**Purpose:** Quick switch between children.

**Components:** `Modal`, `ChildRow`, `AddChildButton`

**Mock data:** 2 children for multi-child demo (`Leo` demo sibling via `useDisplayChildren` when one real child exists)

---

## Build order & current app status

### Recommended build order (one screen at a time, mock data, review in Expo Go)

| Phase | Screens | Notes |
|-------|---------|-------|
| **A — Foundation** | C.1 Splash, 1.2–1.6, 2.4–2.5 | Complete onboarding + auth |
| **B — Core loop** | 3.1–3.3, 4.1, 12.1, 12.2 | Dashboard + child hub + settings nav |
| **C — Child tracking** | 4.3–4.7, 5.1–5.3, 6.1–6.3 | Milestones, growth, vaccines, logs |
| **D — Mother health** | 12.7 enhanced, 9.1–9.4, 8.1–8.4 | Health, nutrition, challenges |
| **E — Engagement** | 7.1–7.4, 10.1–10.4, 3.2 | Coach, community, notifications |
| **F — Monetization** | 11.1–11.4 | Premium flows |
| **G — Polish** | 12.3–12.6, C.2–C.6 | Settings depth, system screens ✅ |

### Currently implemented (complete — Phases A–G)

All screens in sections 1–12 and C.1–C.6 are implemented per spec. Remaining work is backend integration (live Supabase sync, RevenueCat production, AI edge function in production), not missing UI routes.

- [x] 1.1 Welcome (Amazon-style hero, feature tiles, CTAs)
- [x] 1.2 Onboarding overview (progress bar, step cards, loading/error states)
- [x] 1.3 Mother profile (delivery, breastfeeding, validation, Supabase save)
- [x] 1.4 Add child (avatar, gender, birth stats, validation, demo data)
- [x] 1.5 Preferences (goal cards, notification toggle, offline queue)
- [x] 1.6 Permissions (notifications, camera, health primer → dashboard)
- [x] 2.1–2.5 Authentication (sign in, sign up, forgot/reset password, email verification)
- [x] 3.1–3.3 Dashboard (home, notifications, daily tasks)
- [x] 4.3–4.7 Child tracking (milestones, routines, feeding, sleep)
- [x] 5.1–5.3 Growth tracking
- [x] 6.1–6.3 Vaccinations
- [x] 7.1–7.4 AI Coach (gate, conversations, chat, session settings)
- [x] 10.1–10.4 Community (feed, post detail, create, my activity)
- [x] 3.2 Notifications center
- [x] 11.1–11.4 Premium (paywall, compare, subscription, family sharing)
- [x] 4.1–4.2 Child hub + edit profile
- [x] 12.1–12.2 Settings hub + edit profile
- [x] 12.3–12.6 Settings depth (appearance, notifications, privacy, help)
- [x] C.1–C.6 System polish (splash, offline banner, force update, maintenance, 404, child switcher)
- [x] 8.1–8.4 Challenges (catalog, detail, active, progress)
- [x] 9.1–9.4 Nutrition (hub, guides, meal plan, food log)
- [x] 12.7 Mother Health tab (check-in, weight trend, nav)
### Per-screen implementation checklist

When building each screen:

1. Read this section fully
2. Create route file(s) under `app/`
3. Add mock data in `src/features/<domain>/data/` or `mock/`
4. Use shared motion components (`AnimatedScreen`, `Stagger`, `Card`, etc.)
5. Implement: default, loading, empty, error states
6. Mark status `[x]` in this doc when reviewed in Expo Go
7. Do not start next screen until user approves current

---

## Shared component library

| Component | Used in |
|-----------|---------|
| `AnimatedScreen` | All screens |
| `MotionView` / `Stagger` | Lists, forms, welcome |
| `Card` / `Button` | Everywhere |
| `ChildSwitcher` | Home, Child tab, Coach conversations |
| `ChildSwitcherModal` | Home, Child tab |
| `EmptyState` | Dashboard, tracking, community, notifications |
| `ErrorState` | All major flows |
| `LoadingSkeleton` | All major flows |
| `OfflineBanner` | Per-screen + `GlobalOfflineBanner` (root) |
| `SwipeActions` | Notifications, coach archive |
| `PhotoGallery` | Milestone detail |
| `SegmentedControl` | Appearance settings |
| `AccordionItem` | Help & FAQ |

---

*End of screen inventory. All planned screens (Phases A–G) are implemented. Next: production backend wiring and App Store submission.*
