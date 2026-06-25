# Mama & Me — Product Requirements Document (PRD)

| Field | Value |
|-------|-------|
| **Product** | Mama & Me |
| **Version** | 1.0 (Production Launch) |
| **Document Owner** | Product |
| **Last Updated** | June 25, 2026 |
| **Status** | Ready for Engineering & Design |
| **Platforms** | iOS, Android (mobile-first) |

---

## 1. Executive Summary

### 1.1 Vision

Mama & Me is the lifelong parenting companion that walks alongside mothers from pregnancy through their child's adolescence — helping them nurture a strong parent-child relationship while protecting their own physical and emotional health.

### 1.2 Problem Statement

New and experienced mothers face an overwhelming flood of conflicting advice, fragmented tools (feeding trackers, milestone apps, fitness apps, forums), and isolation — especially during postpartum recovery. Existing apps solve narrow slices of the journey but fail to grow with the family.

### 1.3 Solution

A single, stage-aware mobile app that delivers:

- **Daily personalized guidance** for mom and child
- **Health tracking** for postpartum recovery and child development
- **AI-powered coaching** for on-demand parenting support
- **Community** for peer connection without judgment
- **Routines, challenges, and gamification** to build sustainable habits

### 1.4 Success Metrics (12-month post-launch)

| Metric | Target |
|--------|--------|
| Monthly Active Users (MAU) | 250,000 |
| D30 Retention | ≥ 35% |
| Free → Premium conversion | ≥ 6% |
| NPS | ≥ 50 |
| Avg. daily sessions per MAU | ≥ 1.4 |
| AI Coach messages / premium user / week | ≥ 3 |
| Community posts / week (active users) | ≥ 0.3 |

### 1.5 Non-Goals (v1)

- Direct telehealth or medical diagnosis
- Child-facing accounts or social networks for minors
- E-commerce / product marketplace
- Live video consultations
- Replacing pediatrician or OB-GYN care

---

## 2. Life-Stage Framework

The app organizes all content, features, and notifications around seven life stages. A child profile automatically advances stages based on birth date; mothers in third trimester enter via **Pregnancy** mode before birth.

| Stage | Age Range | Primary Mom Needs | Primary Child Focus |
|-------|-----------|-------------------|---------------------|
| **Pregnancy** | Conception → birth | Birth prep, nutrition, mental health, kick counts | Fetal development week-by-week |
| **Newborn** | 0–3 months | Postpartum recovery, breastfeeding, sleep deprivation | Bonding, feeding, first milestones |
| **Infant** | 3–12 months | Return-to-fitness, identity, weaning | Motor skills, solids, vaccines |
| **Toddler** | 1–3 years | Patience, boundaries, self-care | Language, potty, tantrums |
| **Childhood** | 3–12 years | Work-life balance, nutrition planning | School readiness, social skills, health |
| **Puberty** | ~8–14 years | Communication, body image, privacy | Body changes, emotional regulation |
| **Teenage** | 14–18 years | Letting go, trust, mental health vigilance | Independence, academics, identity |

> **Note:** Puberty onset varies widely. The app uses configurable age thresholds and content tagged for overlapping stages.

---

## 3. User Personas

### Persona 1: Amara — First-Time Mom (Primary)

| Attribute | Detail |
|-----------|--------|
| **Age** | 28 |
| **Location** | Urban US |
| **Stage** | Newborn (6 weeks postpartum) |
| **Tech comfort** | High — uses iPhone daily |
| **Goals** | Recover physically, breastfeed successfully, know if baby is on track |
| **Pain points** | Anxious about every cry; Google spirals at 3 AM; feels guilty taking time for herself |
| **Quote** | *"I just want someone to tell me I'm doing okay and what to do tomorrow."* |
| **Premium trigger** | AI coach at 2 AM; postpartum core challenge |

### Persona 2: Priya — Working Mom of Two

| Attribute | Detail |
|-----------|--------|
| **Age** | 34 |
| **Location** | Suburban UK |
| **Stage** | Toddler (2yo) + Childhood (7yo) |
| **Tech comfort** | Medium |
| **Goals** | Efficient routines, healthy meals, coordinate with partner |
| **Pain points** | No time for long articles; needs quick actionable tips; juggles two schedules |
| **Quote** | *"I need an app that respects that I have 5 minutes, not 5 hours."* |
| **Premium trigger** | Family plan; meal plans; multi-child dashboard |

### Persona 3: Elena — Single Mom, Teen Parent

| Attribute | Detail |
|-----------|--------|
| **Age** | 39 |
| **Location** | US Midwest |
| **Stage** | Teenage (15yo) |
| **Tech comfort** | Medium |
| **Goals** | Stay connected with teen; support mental health; navigate hard conversations |
| **Pain points** | Feels previous parenting apps "aged out"; teen privacy concerns; limited local support |
| **Quote** | *"Nobody talks about how hard it is when they stop needing you the same way."* |
| **Premium trigger** | Teen communication guides; AI role-play for difficult conversations |

### Persona 4: Fatima — Expecting Mom (Pregnancy)

| Attribute | Detail |
|-----------|--------|
| **Age** | 31 |
| **Location** | Canada |
| **Stage** | Pregnancy (32 weeks) |
| **Goals** | Prepare for birth, pack hospital bag, understand postpartum realistically |
| **Pain points** | Birth plan anxiety; conflicting advice from family; fear of the unknown |
| **Quote** | *"Everyone tells me about the baby. Nobody tells me what happens to me after."* |
| **Premium trigger** | Birth plan builder; postpartum prep course |

### Persona 5: David — Secondary Caregiver (Partner)

| Attribute | Detail |
|-----------|--------|
| **Age** | 33 |
| **Role** | Father / partner on Family plan |
| **Goals** | Support partner, share routines, understand developmental stages |
| **Pain points** | Feels excluded from mom-centric apps; wants actionable "how to help" guidance |
| **Quote** | *"I want to help but I don't know what's normal."* |
| **Premium trigger** | Family plan secondary seat |

### Persona 6: Mei — Health-Conscious Recovering Mom

| Attribute | Detail |
|-----------|--------|
| **Age** | 30 |
| **Stage** | Infant (8 months) |
| **Goals** | Lose postpartum weight safely; rebuild core; maintain milk supply |
| **Pain points** | Generic fitness apps ignore diastasis recti; scared to exercise wrong |
| **Quote** | *"I want my body back but not at the cost of my baby's health or mine."* |
| **Premium trigger** | 30-day core rebuild; nutrition meal plans |

---

## 4. User Stories

Stories are grouped by epic. Priority: **P0** (launch blocker), **P1** (launch), **P2** (fast follow), **P3** (future).

### Epic A: Account & Onboarding

| ID | Story | Priority |
|----|-------|----------|
| A-01 | As a new user, I want to create an account with email so I can save my data securely. | P0 |
| A-02 | As a pregnant user, I want to enter my due date so content is pregnancy-appropriate before birth. | P1 |
| A-03 | As a new mom, I want to add my baby's name and birth date so guidance is age-personalized. | P0 |
| A-04 | As a user, I want to select my top priorities (recovery, nutrition, development, etc.) so my home feed is tailored. | P0 |
| A-05 | As a mom of multiple children, I want to add and switch between child profiles. | P1 |
| A-06 | As a partner, I want to join via Family plan invite so we share routines and milestones. | P2 |

### Epic B: Home & Daily Guidance

| ID | Story | Priority |
|----|-------|----------|
| B-01 | As a mom, I want a daily tip for me and my child so I learn something actionable each day. | P0 |
| B-02 | As a mom, I want to see my child's current life stage and age at a glance. | P0 |
| B-03 | As a mom, I want quick actions (log health, growth, routines) from home so I don't navigate deep menus. | P0 |
| B-04 | As a user, I want content to automatically update when my child enters a new life stage. | P1 |
| B-05 | As a pregnant user, I want week-by-week fetal development and body changes. | P1 |

### Epic C: Child Development

| ID | Story | Priority |
|----|-------|----------|
| C-01 | As a mom, I want age-appropriate milestones so I know what to expect and celebrate. | P0 |
| C-02 | As a mom, I want to mark milestones complete and add photos so I have a memory journal. | P1 |
| C-03 | As a mom, I want to log weight, height, and head circumference and see growth charts. | P1 |
| C-04 | As a mom, I want vaccination reminders based on my country's schedule. | P1 |
| C-05 | As a mom, I want feeding guidance including when and how to start solids. | P0 |
| C-06 | As a parent of a teen, I want communication prompts appropriate for adolescents. | P2 |

### Epic D: Mother Health

| ID | Story | Priority |
|----|-------|----------|
| D-01 | As a postpartum mom, I want a daily mood/sleep/pain check-in so I track my recovery. | P0 |
| D-02 | As a mom, I want to see trends over time so I notice patterns and discuss with my provider. | P1 |
| D-03 | As a mom, I want postpartum-specific exercise challenges so I rebuild safely. | P0 |
| D-04 | As a mom, I want nutrition guides for breastfeeding and recovery so I eat well without guesswork. | P0 |
| D-05 | As a mom experiencing high pain or low mood consistently, I want a gentle prompt to seek professional help. | P1 |

### Epic E: AI Coach

| ID | Story | Priority |
|----|-------|----------|
| E-01 | As a premium mom, I want to ask parenting questions anytime and get evidence-based answers. | P1 |
| E-02 | As a mom, I want the AI to know my child's age so answers are stage-appropriate. | P1 |
| E-03 | As a mom, I want conversation history so I can refer back to prior advice. | P1 |
| E-04 | As a mom, I want the AI to refuse medical diagnosis and direct me to professionals when appropriate. | P0 |
| E-05 | As a parent of a teen, I want to practice difficult conversations with AI role-play. | P3 |

### Epic F: Routines & Family

| ID | Story | Priority |
|----|-------|----------|
| F-01 | As a mom, I want to create daily routines (feeding, bath, bedtime) with reminders. | P1 |
| F-02 | As a mom, I want to mark routines complete and build streaks. | P1 |
| F-03 | As a family, I want shared routines visible to both caregivers on Family plan. | P2 |

### Epic G: Community

| ID | Story | Priority |
|----|-------|----------|
| G-01 | As a mom, I want to read posts from others at my life stage so I feel less alone. | P1 |
| G-02 | As a mom, I want to post anonymously so I can ask sensitive questions safely. | P1 |
| G-03 | As a mom, I want to filter community by category (newborn, nutrition, mental health). | P1 |
| G-04 | As a mom, I want to report harmful content so the community stays safe. | P0 |

### Epic H: Subscription & Monetization

| ID | Story | Priority |
|----|-------|----------|
| H-01 | As a free user, I want core features at no cost so I can evaluate the app. | P0 |
| H-02 | As a user, I want a clear paywall explaining premium benefits before I pay. | P0 |
| H-03 | As a subscriber, I want to restore purchases when I change devices. | P0 |
| H-04 | As a family, I want a plan that covers two caregivers at a discount. | P2 |

---

## 5. Screens & Information Architecture

### 5.1 Screen Inventory

#### Authentication (Unauthenticated)

| Screen | Purpose | Key Elements |
|--------|---------|--------------|
| **Welcome** | Brand intro, value prop | Hero, Get Started, Sign In |
| **Sign Up** | Account creation | Name, email, password, ToS consent |
| **Sign In** | Returning users | Email, password, forgot password link |
| **Forgot Password** | Password recovery | Email input, confirmation state |

#### Onboarding (First Run)

| Screen | Purpose | Key Elements |
|--------|---------|--------------|
| **Onboarding Intro** | Set expectations | 3 value pillars, Continue |
| **Pregnancy or Parent?** | Branching | Due date vs. birth date path |
| **Add Child** | Child profile | Name, birth date, gender (optional), photo |
| **Set Priorities** | Personalization | Multi-select goals, finish CTA |

#### Main App (Authenticated — Tab Navigator)

| Tab | Screen | Purpose | Key Elements |
|-----|--------|---------|--------------|
| **Home** | Dashboard | Daily hub | Greeting, daily tip, child age card, quick actions, premium upsell |
| **Baby** | Child development | Track growth & milestones | Milestone list, feeding guide, vaccine schedule, growth log CTA |
| **My Health** | Mom wellness | Self-care & fitness | Daily check-in, mood trends, nutrition guides, exercise challenges |
| **Coach** | AI parenting coach | On-demand guidance | Chat interface (premium), session history, suggested prompts |
| **Community** | Peer support | Social connection | Category filters, post feed, create post, like/comment |

#### Stack / Modal Screens

| Screen | Purpose |
|--------|---------|
| **Growth Log** | Add/view weight, height, head circumference |
| **Growth Chart** | Percentile visualization (premium) |
| **Milestone Detail** | Description, mark complete, add photo |
| **Health Check-In** | Mood, sleep, energy, pain, symptoms form |
| **Health Trends** | Charts over 7/30/90 days |
| **Challenge Detail** | Challenge overview, daily task, enroll CTA |
| **Challenge Day** | Today's exercise task, mark complete, streak |
| **Routine Builder** | Create/edit routine with time + days |
| **Routine List** | Today's routines, completion toggles |
| **Vaccination List** | Upcoming + completed vaccines |
| **Vaccine Detail** | Schedule, mark administered, add provider |
| **Nutrition Guide Detail** | Foods, tips, avoid list by stage |
| **Meal Plan** | Weekly meal suggestions (premium) |
| **Coach Session** | Full chat thread |
| **Create Post** | Text, category, anonymous toggle |
| **Post Detail** | Comments thread |
| **Paywall** | Premium features, pricing, purchase, restore |
| **Settings** | Profile, theme, notifications, subscription, sign out |
| **Child Switcher** | Select active child (multi-child) |
| **Pregnancy Dashboard** | Week counter, fetal size, symptom log (pregnancy mode) |
| **Export Records** | PDF growth + vaccine report for pediatrician (P2) |

### 5.2 Navigation Map

```
Welcome → Sign Up → Onboarding → Home (tabs)
                ↘ Sign In ↗

Home ──quick action──► Health Check-In / Growth Log / Routines / Challenges
Baby ──► Milestone Detail / Vaccination List / Growth Chart
My Health ──► Challenge Detail / Nutrition Guide / Health Trends
Coach ──► Coach Session (premium gate)
Community ──► Create Post / Post Detail
Settings ──► Paywall / Child Switcher / Notification Prefs
```

---

## 6. Features — Detailed Specifications

### 6.1 Daily Guidance Engine

**Description:** Personalized daily content for mom and child based on life stage, priorities, and postpartum week.

| Requirement | Detail |
|-------------|--------|
| Content types | Tips, articles (short), video links (curated), affirmations |
| Personalization inputs | Child age, life stage, mom priorities, delivery date, subscription tier |
| Refresh cadence | New tip daily at local midnight; push notification optional |
| Premium content | ~30% of tips marked premium; advanced recovery & teen content |
| Pregnancy mode | Week-by-week content from LMP or due date |

**Acceptance Criteria:**
- [ ] Tip changes daily and does not repeat within 30 days for same stage
- [ ] Tip category matches at least one user priority when set
- [ ] Pregnancy users see fetal week content, not infant milestones

---

### 6.2 Child Development & Milestones

| Feature | Free | Premium |
|---------|------|---------|
| View age-appropriate milestones | ✅ | ✅ |
| Mark milestone complete | ✅ | ✅ |
| Add photo to milestone | ✅ | ✅ |
| Growth logging | ✅ (last 5 entries) | ✅ (unlimited) |
| Growth percentile charts | ❌ | ✅ |
| Vaccination schedule | ✅ | ✅ |
| Vaccine reminders | ✅ (1 child) | ✅ (all children) |

**Milestone categories:** Motor, cognitive, language, social, feeding

**Data sources:** CDC, WHO, AAP guidelines — localized by user locale (P2)

---

### 6.3 Mother Health Tracking

**Daily Check-In Fields:**

| Field | Scale | Required |
|-------|-------|----------|
| Mood | 1–5 emoji | Optional |
| Sleep hours | 0–24 decimal | Optional |
| Energy | 1–5 | Optional |
| Pain | 0–10 | Optional |
| Bleeding (postpartum) | 0–5 | Optional (< 12 weeks) |
| Symptoms | Multi-select chips | Optional |
| Notes | Free text | Optional |

**Safety trigger:** If mood ≤ 2 for 5 consecutive days OR pain ≥ 8 for 3 days → show supportive resource card with crisis line numbers (localized) and "talk to your provider" CTA. Never diagnose.

---

### 6.4 Postpartum Recovery & Exercise Challenges

| Challenge | Duration | Tier | Target Stage |
|-----------|----------|------|--------------|
| Gentle Recovery Week 1 | 7 days | Free | Postpartum weeks 1–2 |
| Pelvic Floor Reset | 14 days | Premium | Postpartum weeks 2–12 |
| 30-Day Core Rebuild | 30 days | Premium | Postpartum month 2+ |
| Walk to 10K Steps | 21 days | Free | All stages |
| Stress Relief Stretching | 14 days | Free | All stages |

**Requirements:**
- User must confirm provider clearance before postpartum exercise challenges
- Exercises include illustrations or short video (P1)
- Rest day built into every challenge

---

### 6.5 Nutrition

| Content | Stages Covered |
|---------|----------------|
| Postpartum recovery foods | Postpartum |
| Breastfeeding nutrition | Postpartum, infant |
| Starting solids guide | Infant (4–6 mo+) |
| Toddler balanced meals | Toddler |
| School lunch ideas | Childhood |
| Teen nutrition (iron, protein) | Teenage |

**Premium:** Weekly meal plan generator based on breastfeeding status, dietary restrictions, and family size.

---

### 6.6 Vaccination Reminders

- Pre-loaded schedules: US (CDC), UK (NHS), CA — expandable
- Auto-generate schedule from birth date
- Push reminder 7 days before and day-of
- Mark administered with date, provider, lot number (optional)
- Export vaccine record as PDF (premium)

---

### 6.7 Family Routines

| Routine Type | Examples |
|--------------|----------|
| Feeding | Breastfeed, bottle, solids |
| Sleep | Nap, bedtime |
| Bath | Evening bath |
| Play | Tummy time, outdoor time |
| Exercise | Mom workout |
| Self-care | Meditation, journaling |
| Custom | User-defined |

**Recurrence:** Daily, specific days of week, one-time  
**Notifications:** OneSignal push at scheduled time (user-configurable lead time)

---

## 7. Life-Stage Content Matrix

Content and feature emphasis by stage:

| Feature | Pregnancy | Newborn | Infant | Toddler | Childhood | Puberty | Teenage |
|---------|-----------|---------|--------|---------|-----------|---------|---------|
| Daily tips | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Fetal week tracker | ✅ | — | — | — | — | — | — |
| Postpartum check-in | — | ✅ | ✅ | ○ | — | — | — |
| Breastfeeding support | ○ | ✅ | ✅ | — | — | — | — |
| Solid food guide | — | — | ✅ | ✅ | — | — | — |
| Milestones | — | ✅ | ✅ | ✅ | ✅ | ○ | ○ |
| Growth charts | — | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Vaccines | — | ✅ | ✅ | ✅ | ✅ | ✅ | ○ |
| Potty training | — | — | — | ✅ | — | — | — |
| School readiness | — | — | — | ○ | ✅ | — | — |
| Puberty education | — | — | — | — | — | ✅ | ○ |
| Teen communication | — | — | — | — | — | ✅ | ✅ |
| Mental health resources | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |

✅ = primary focus · ○ = secondary

---

## 8. Subscription Plans

### 8.1 Plan Comparison

| Feature | Free | Premium ($9.99/mo · $59.99/yr) | Family ($79.99/yr) |
|---------|------|-------------------------------|---------------------|
| Daily tips & basic milestones | ✅ | ✅ | ✅ |
| Health check-in | ✅ | ✅ | ✅ |
| 1 exercise challenge | ✅ | ✅ | ✅ |
| Community (read + post) | ✅ | ✅ | ✅ |
| 1 child profile | ✅ | ✅ | ✅ |
| AI Parenting Coach | ❌ | ✅ (20 msg/hr) | ✅ |
| All exercise challenges | ❌ | ✅ | ✅ |
| Meal plans | ❌ | ✅ | ✅ |
| Growth percentile charts | ❌ | ✅ | ✅ |
| Unlimited growth history | ❌ | ✅ | ✅ |
| PDF export (growth + vaccines) | ❌ | ✅ | ✅ |
| Multi-child profiles | ❌ | ✅ (up to 4) | ✅ (up to 4) |
| Secondary caregiver account | ❌ | ❌ | ✅ (1 partner) |
| Shared routines | ❌ | ❌ | ✅ |
| Priority community badge | ❌ | ❌ | ✅ |

### 8.2 Trial & Promotions

| Promotion | Detail |
|-----------|--------|
| Free trial | 7-day Premium trial for new users (App Store / Play policy compliant) |
| Annual discount | ~50% vs monthly ($4.99/mo effective) |
| Referral | Give 1 month Premium, get 1 month (P2) |
| Postpartum bundle | Partner with hospital networks (B2B2C, P3) |

### 8.3 Paywall Triggers (Soft)

Show paywall when user attempts:
- AI Coach first message
- Premium challenge enrollment
- Growth percentile chart view
- Meal plan access
- PDF export
- Adding 2nd child profile (free tier)

**Rule:** Never block safety-critical content (mental health resources, crisis lines) behind paywall.

---

## 9. Notifications

### 9.1 Notification Channels (OneSignal)

| Channel | Default | User Configurable |
|---------|---------|-------------------|
| Daily tip | On | ✅ |
| Routine reminders | On | ✅ per routine |
| Vaccine reminders | On | ✅ |
| Challenge streak | On | ✅ |
| Community replies | On | ✅ |
| AI coach follow-up | Off | ✅ |
| Marketing / promotions | Off | ✅ |
| Weekly summary | On | ✅ |

### 9.2 Notification Catalog

| ID | Trigger | Message Template | Stage |
|----|---------|------------------|-------|
| N-01 | Daily 8 AM local | "Good morning, {name}! Today's tip: {tip_title}" | All |
| N-02 | Routine time | "Time for {routine_name} with {child_name}" | All |
| N-03 | Vaccine -7 days | "{child_name}'s {vaccine} is due next week" | Infant–Childhood |
| N-04 | Vaccine day-of | "Today: {child_name}'s {vaccine} appointment" | Infant–Childhood |
| N-05 | Streak at risk | "You're on a {n}-day streak! Complete today's challenge" | All |
| N-06 | Milestone age reached | "{child_name} may be ready for: {milestone}" | Newborn–Childhood |
| N-07 | Inactive 3 days | "We miss you! Here's what's new for {child_stage}" | All |
| N-08 | Postpartum week | "Week {n} postpartum — here's what to expect" | Newborn |
| N-09 | Pregnancy week | "Week {n} — your baby is the size of a {fruit}" | Pregnancy |
| N-10 | Community reply | "Someone replied to your post" | All |
| N-11 | Premium trial ending | "Your trial ends in 2 days — keep your coach access" | All |
| N-12 | Health check-in reminder | "How are you feeling today? Quick 30-second check-in" | Postpartum |

### 9.3 Notification Rules

- Quiet hours: 10 PM – 7 AM local (no non-urgent notifications)
- Max 2 marketing notifications per week
- Crisis / safety content never uses push — in-app only
- User can disable all notifications except vaccine reminders (opt-in required to disable vaccines)

---

## 10. Gamification

### 10.1 Design Principles

- **Celebrate, don't shame** — no public leaderboards for weight or body
- **Mom-first** — rewards emphasize self-care and consistency, not perfection
- **Child milestones as achievements** — positive framing ("First smile captured!")

### 10.2 Mechanics

| Mechanic | Description | Example |
|----------|-------------|---------|
| **Streaks** | Consecutive days completing a routine or challenge | 7-day pelvic floor streak 🔥 |
| **Milestone badges** | Awarded when user logs a developmental milestone | "First Steps" badge |
| **Challenge completion** | Certificate-style celebration on challenge finish | "30-Day Core Rebuild Complete" |
| **Weekly wellness score** | Private score based on check-ins, routines, challenges | "You showed up 5/7 days this week" |
| **Memory journal** | Photo timeline of milestone completions | Scrollable visual history |
| **Level system (Mom)** | XP from check-ins, routines, challenges — no child XP | Level 5: "Thriving Mama" |
| **Gentle nudges** | Streak-at-risk notification, not guilt copy | "Ready for today's 5-minute stretch?" |

### 10.3 XP Sources

| Action | XP |
|--------|-----|
| Daily health check-in | 10 |
| Complete routine | 5 |
| Complete challenge day | 15 |
| Log milestone | 20 |
| Log growth measurement | 10 |
| Community post (max 1/day) | 5 |
| AI coach conversation | 5 |

### 10.4 Anti-Patterns (Do Not Build)

- ❌ Weight loss leaderboards
- ❌ "Perfect mom" scoring visible to others
- ❌ Losing streaks displayed publicly
- ❌ Notifications that induce guilt ("You failed your baby")

---

## 11. AI Features

### 11.1 AI Parenting Coach (Premium)

| Capability | Detail |
|------------|--------|
| Model | GPT-4o-mini (cost-optimized; upgrade path to GPT-4o for Family) |
| Context | Child age/stage, recent milestones, mom priorities, conversation history (last 20 messages) |
| Tone | Warm, evidence-based, non-judgmental, concise (2–4 paragraphs) |
| Rate limit | 20 messages/hour/user |
| Refusal rules | No diagnosis, no medication dosing, no replacement for emergency care |

**Suggested Prompts (by stage):**

| Stage | Example Prompts |
|-------|-----------------|
| Newborn | "Is cluster feeding normal at 2 weeks?" |
| Infant | "How do I introduce peanut butter safely?" |
| Toddler | "My 2-year-old throws food — what can I try?" |
| Childhood | "How much screen time is appropriate for a 7-year-old?" |
| Puberty | "How do I talk to my 10-year-old about body changes?" |
| Teenage | "My teen won't open up — how can I connect?" |

### 11.2 AI Safety Guardrails

| Scenario | Response Behavior |
|----------|-------------------|
| Medical emergency keywords | Immediate: "Please call emergency services or your provider now." |
| Self-harm (mom) | Crisis resources + hotline numbers (988, localized) |
| Medication question | "I can't advise on medications — please consult your pediatrician." |
| Abuse disclosure | Resources + professional support links; log for review (no auto-report) |
| Vaccine misinformation challenge | Evidence-based info + "discuss with your provider" |

### 11.3 Future AI Features (P2–P3)

| Feature | Description |
|---------|-------------|
| Meal plan generator | AI weekly meal plan from dietary prefs + stage |
| Sleep pattern analysis | Summarize logged sleep and suggest routines |
| Conversation role-play | Practice teen conversations with AI playing the teen |
| Daily briefing | Morning AI summary: "Today for {child}, focus on…" |
| Cry pattern assistant (P3) | Optional audio logging with general soothing suggestions — not diagnosis |

---

## 12. Community Features

### 12.1 Core Community (P1)

| Feature | Detail |
|---------|--------|
| Post feed | Chronological + stage-filtered |
| Categories | General, Newborn, Toddler, Health, Nutrition, Mental Health |
| Anonymous posting | Toggle on create; display name hidden |
| Likes & comments | Standard social interactions |
| Report post | Reason selection → moderation queue |
| Block user | Hide all content from blocked user |

### 12.2 Moderation

| Layer | Implementation |
|-------|----------------|
| Automated | Keyword filter for spam, hate speech, medical misinformation flags |
| Human review | Reported posts reviewed within 24 hours |
| Community guidelines | Displayed on first post; link in settings |
| Prohibited content | Medical advice posing as professional, sales/spam, harassment, misinformation |

### 12.3 Future Community (P2–P3)

- Stage-specific groups ("January 2026 Babies")
- Expert AMA sessions (lactation consultant, pediatric PT)
- Local mom meetups (privacy-sensitive, opt-in)
- Partner/caregiver discussion space

---

## 13. Edge Cases & Error Handling

### 13.1 User & Account Edge Cases

| Edge Case | Expected Behavior |
|-----------|-------------------|
| User signs up but doesn't verify email | Allow limited access; prompt verification for community posting |
| User adds child with future birth date | Block save; show validation error |
| User adds child born > 18 years ago | Allow (supports teen stage); no infant content shown |
| User deletes account | GDPR delete: purge all data within 30 days; confirm dialog |
| User has no children and isn't pregnant | Show pregnancy path or "add child" empty state; mom-only content |
| Partner invite expired | Regenerate invite from Family plan owner |
| Subscription expires mid-session | Graceful downgrade; AI coach shows paywall on next message |
| Restore purchases fails | Show support contact; don't block free features |

### 13.2 Content & Data Edge Cases

| Edge Case | Expected Behavior |
|-----------|-------------------|
| Child age passes stage boundary at midnight | Refresh content on next app open; optional push "New stage!" |
| Premature birth | Allow adjusted age toggle (P2); content uses corrected age |
| Multiple children at different stages | Active child switcher; home feed reflects active child |
| Offline mode | Queue health logs, routine completions; show cached tips |
| Offline > 7 days | Show "connect to sync" banner; replay queue on reconnect |
| Timezone change | Recalculate notification times; routine times stay wall-clock |
| Duplicate vaccine logged | Warn "already recorded on this date" |
| Growth measurement outlier | Soft warning: "This seems unusual — double-check?" |

### 13.3 Health & Safety Edge Cases

| Edge Case | Expected Behavior |
|-----------|-------------------|
| Mom logs pain 10/10 | Immediate in-app card: "Consider contacting your provider or emergency services" |
| 5 days mood ≤ 2 | Postpartum depression resource card; PPD screening link |
| AI receives emergency query | Bypass AI; show emergency template |
| User posts self-harm in community | Auto-flag for urgent moderation; show resources to poster |
| User under 18 creates account | Require 18+ at signup; COPPA — no child accounts |

### 13.4 Technical Edge Cases

| Edge Case | Expected Behavior |
|-----------|-------------------|
| Supabase down | Offline mode; retry with exponential backoff |
| OpenAI rate limit hit | "Coach is busy — try again in a few minutes" |
| Push token invalid | Re-register on next app open |
| RevenueCat sync delay | 15-min grace period for premium features after purchase |
| App backgrounded during purchase | Handle via RevenueCat listener on resume |

---

## 14. Analytics Events (PostHog)

### 14.1 Naming Convention

`{object}_{action}` — lowercase, snake_case

### 14.2 Core Events

#### Acquisition & Onboarding

| Event | Properties |
|-------|------------|
| `app_opened` | `environment`, `app_version` |
| `user_signed_up` | `method` (email) |
| `user_signed_in` | `method` |
| `onboarding_started` | — |
| `onboarding_child_added` | `has_birth_date`, `life_stage` |
| `onboarding_completed` | `priorities[]`, `is_pregnant` |
| `onboarding_skipped_child` | — |

#### Engagement

| Event | Properties |
|-------|------------|
| `daily_tip_viewed` | `tip_id`, `life_stage`, `category`, `is_premium` |
| `daily_tip_shared` | `tip_id` |
| `milestone_viewed` | `milestone_id`, `life_stage` |
| `milestone_completed` | `milestone_id`, `child_id`, `has_photo` |
| `growth_logged` | `child_id`, `has_weight`, `has_height` |
| `health_checkin_submitted` | `mood`, `has_pain`, `postpartum_week` |
| `routine_completed` | `routine_id`, `routine_type` |
| `challenge_started` | `challenge_id`, `difficulty` |
| `challenge_day_completed` | `challenge_id`, `day_number`, `streak` |
| `challenge_completed` | `challenge_id`, `duration_days` |
| `vaccine_marked_administered` | `vaccine_name`, `child_id` |

#### AI Coach

| Event | Properties |
|-------|------------|
| `coach_session_started` | `child_id`, `life_stage` |
| `coach_message_sent` | `session_id`, `message_length` |
| `coach_message_received` | `session_id`, `response_time_ms` |
| `coach_suggested_prompt_tapped` | `prompt_text` |
| `coach_rate_limit_hit` | — |
| `coach_safety_redirect` | `trigger_type` |

#### Community

| Event | Properties |
|-------|------------|
| `community_post_created` | `category`, `is_anonymous`, `content_length` |
| `community_post_liked` | `post_id` |
| `community_comment_created` | `post_id` |
| `community_post_reported` | `post_id`, `reason` |
| `community_category_filtered` | `category` |

#### Monetization

| Event | Properties |
|-------|------------|
| `paywall_viewed` | `trigger_source` |
| `paywall_dismissed` | `trigger_source` |
| `subscription_trial_started` | `product_id` |
| `subscription_purchased` | `product_id`, `price`, `currency` |
| `subscription_restored` | `tier` |
| `subscription_cancelled` | `tier`, `days_subscribed` |

#### Notifications

| Event | Properties |
|-------|------------|
| `push_notification_received` | `notification_id` |
| `push_notification_opened` | `notification_id` |
| `push_permission_granted` | — |
| `push_permission_denied` | — |

### 14.3 User Properties (Identify)

| Property | Type | Set When |
|----------|------|----------|
| `subscription_tier` | string | Purchase / restore |
| `life_stage` | string | Child added / age update |
| `child_count` | number | Child add/remove |
| `is_pregnant` | boolean | Onboarding |
| `postpartum_week` | number | Weekly update |
| `priorities` | string[] | Onboarding |
| `locale` | string | Signup |
| `onboarding_completed` | boolean | Onboarding finish |
| `days_since_signup` | number | Daily compute |

### 14.4 Funnels to Dashboard

1. **Activation:** `user_signed_up` → `onboarding_completed` → `health_checkin_submitted` OR `milestone_viewed`
2. **Premium conversion:** `paywall_viewed` → `subscription_trial_started` → `subscription_purchased`
3. **Retention:** `app_opened` D1, D7, D30
4. **AI engagement:** `coach_session_started` → `coach_message_sent` (×3) → D7 return
5. **Community activation:** `community_post_created` OR `community_post_liked` (≥3)

---

## 15. Legal, Privacy & Compliance

| Area | Requirement |
|------|-------------|
| **Disclaimer** | "Not a substitute for professional medical advice" on health, AI, and nutrition content |
| **Privacy Policy** | GDPR + CCPA compliant; data export and deletion in Settings |
| **COPPA** | No accounts for children; parent-managed data only |
| **HIPAA** | Not a covered entity; no PHI sharing without explicit consent |
| **AI transparency** | Label AI responses; explain data sent to AI (child age, question text) |
| **Community** | Acceptable use policy; age 18+ required |
| **Subscriptions** | Apple/Google IAP compliance; clear renewal terms |

---

## 16. Launch Phases & Milestones

| Phase | Timeline | Deliverables |
|-------|----------|--------------|
| **Alpha** | Month 1–2 | Auth, onboarding, home, milestones, health check-in, 1 challenge |
| **Beta** | Month 3–4 | AI coach, vaccines, routines, community, premium, push |
| **Launch** | Month 5 | App Store + Play Store, pregnancy mode, growth charts |
| **Growth** | Month 6–8 | Family plan, meal plans, localization (ES, FR) |
| **Expand** | Month 9–12 | Puberty/teen content, PDF export, expert AMAs |

---

## 17. Open Questions

| # | Question | Owner | Decision By |
|---|----------|-------|-------------|
| 1 | Support corrected age for premature babies at launch or P2? | Product + Medical Advisor | Beta |
| 2 | Which vaccine schedules at launch — US only or US + UK + CA? | Product | Alpha |
| 3 | AI coach: streaming responses or full-block? | Engineering | Beta |
| 4 | Community: allow image posts at launch? | Product + Trust & Safety | Beta |
| 5 | B2B hospital partnership pilot before or after consumer launch? | CEO | Month 6 |

---

## 18. Appendix

### A. Competitive Landscape

| App | Strength | Gap Mama & Me Fills |
|-----|----------|---------------------|
| Huckleberry | Sleep tracking | No mom health; ages out early |
| BabyCenter | Pregnancy content | No teen stage; no AI coach |
| Peloton | Fitness | Not postpartum-safe or child-aware |
| Peanut | Mom social | No development tracking or AI |
| Wonder Weeks | Leap tracking | Narrow window; no mom wellness |

### B. Content Sources & Medical Review

All health content must be reviewed by:
- Board-certified pediatrician (child content)
- OB-GYN or women's health NP (postpartum content)
- Registered dietitian (nutrition content)
- Adolescent health specialist (puberty/teen content)

Review cadence: Annual + ad-hoc for guideline changes.

### C. Related Documents

- `ARCHITECTURE.md` — Technical architecture
- `supabase/migrations/001_initial_schema.sql` — Database schema
- `.env.example` — Environment configuration

---

*This PRD is a living document. All changes require Product sign-off and engineering impact assessment.*
