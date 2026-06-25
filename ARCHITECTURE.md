# Mama & Me — Production Architecture

> Mobile-first parenting companion: childbirth through adolescence.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Expo SDK 56 + React Native 0.85 |
| Language | TypeScript (strict) |
| Routing | Expo Router (file-based) |
| Styling | NativeWind v4 + Tailwind CSS |
| Backend | Supabase (Postgres, Auth, Edge Functions, Storage) |
| AI | OpenAI GPT-4o-mini (via Supabase Edge Function proxy) |
| Push | OneSignal |
| Subscriptions | RevenueCat |
| Client State | Zustand + MMKV persistence |
| Server State | TanStack React Query + AsyncStorage offline cache |
| Analytics | PostHog |
| Error Monitoring | Sentry |
| Testing | Jest + React Native Testing Library |
| E2E | Detox (configured, run on CI) |

---

## 1. Folder Structure

```
mama-and-me/
├── app/                              # Expo Router — routes only (thin screens)
│   ├── _layout.tsx                   # Root layout + providers
│   ├── index.tsx                     # Auth-gated redirect
│   ├── (auth)/                       # Unauthenticated flow
│   │   ├── welcome.tsx
│   │   ├── sign-in.tsx
│   │   ├── sign-up.tsx
│   │   └── forgot-password.tsx
│   ├── (onboarding)/                 # First-run setup
│   │   ├── index.tsx
│   │   ├── add-child.tsx
│   │   └── preferences.tsx
│   └── (app)/                        # Authenticated app
│       ├── (tabs)/                   # Main tab navigator
│       │   ├── index.tsx             # Home / daily dashboard
│       │   ├── child.tsx             # Development & milestones
│       │   ├── health.tsx            # Mom health & challenges
│       │   ├── coach.tsx             # AI parenting coach
│       │   └── community.tsx         # Community support
│       ├── settings.tsx
│       └── paywall.tsx
│
├── src/
│   ├── core/                         # Cross-cutting infrastructure
│   │   ├── config/                   # Env vars, constants, query keys
│   │   ├── hooks/                    # useTheme, useNetworkStatus
│   │   ├── lib/                      # Supabase, storage, analytics, Sentry
│   │   ├── providers/                # AppProviders (Query, Auth sync)
│   │   ├── stores/                   # Zustand stores
│   │   └── types/                    # Database types, shared interfaces
│   │
│   ├── features/                     # Feature modules (domain-driven)
│   │   ├── auth/
│   │   │   ├── api/                  # authApi
│   │   │   └── hooks/                # useAuth, useAuthListener
│   │   ├── children/
│   │   │   ├── api/
│   │   │   ├── hooks/
│   │   │   └── components/
│   │   ├── guidance/
│   │   │   └── data/                 # Daily tips, milestones (seed content)
│   │   ├── health/
│   │   │   ├── api/
│   │   │   └── hooks/
│   │   ├── nutrition/
│   │   │   └── data/
│   │   ├── coach/
│   │   │   └── api/
│   │   ├── community/
│   │   │   ├── api/
│   │   │   └── hooks/
│   │   ├── subscription/
│   │   │   └── api/
│   │   └── notifications/
│   │       └── api/
│   │
│   └── shared/
│       ├── components/ui/            # Button, Card, Heading, etc.
│       └── utils/                    # age.ts, formatting
│
├── supabase/
│   ├── migrations/                   # SQL schema + RLS
│   └── functions/
│       └── ai-coach/                 # OpenAI proxy (rate-limited)
│
├── __tests__/                        # Unit tests
├── e2e/                              # Detox E2E tests
├── assets/
├── global.css
├── tailwind.config.js
├── babel.config.js
├── metro.config.js
└── app.json
```

### Principles

- **Routes are thin** — `app/` files compose feature hooks/components, no business logic.
- **Features are self-contained** — each domain owns its API, hooks, components, and types.
- **Core is framework-level** — auth storage, query client, analytics, config live in `core/`.
- **Colocation over layers** — prefer `features/health/api/` over a global `services/` dumping ground.

---

## 2. Database Schema

See `supabase/migrations/001_initial_schema.sql` for the full DDL.

### Entity Relationship Overview

```
auth.users ──1:1── profiles
profiles ──1:N── children
children ──1:N── growth_records
children ──1:N── milestone_completions
children ──1:N── vaccination_records
profiles ──1:N── mother_health_logs
profiles ──1:N── daily_routines
profiles ──1:N── challenge_enrollments
profiles ──1:N── coach_sessions ──1:N── coach_messages
profiles ──1:N── community_posts
profiles ──1:N── push_tokens
```

### Key Tables

| Table | Purpose |
|-------|---------|
| `profiles` | User metadata, delivery date, subscription tier |
| `children` | Child profiles with birth data |
| `growth_records` | Weight, height, head circumference over time |
| `milestone_templates` | Reference milestone definitions (seeded) |
| `milestone_completions` | Per-child milestone achievements |
| `mother_health_logs` | Daily mood, sleep, pain, symptoms |
| `vaccination_records` | Scheduled + administered vaccines |
| `daily_routines` | Family routines with recurrence |
| `exercise_challenges` | Challenge catalog (reference) |
| `challenge_enrollments` | User progress in challenges |
| `coach_sessions` / `coach_messages` | AI coach conversation history |
| `community_posts` / `comments` / `likes` | Community feature |
| `push_tokens` | OneSignal device tokens |

### Row Level Security

All user data tables enforce `auth.uid()` ownership. Community posts are publicly readable; writes require authentication. Reference tables (milestones, challenges) are read-only for all authenticated users.

---

## 3. Navigation Structure

```
Root Stack
├── index (redirect based on auth state)
├── (auth) Stack
│   ├── welcome
│   ├── sign-in
│   ├── sign-up
│   └── forgot-password
├── (onboarding) Stack
│   ├── index → add-child → preferences
├── (app) Stack
│   ├── (tabs) Tab Navigator
│   │   ├── Home (daily tips, quick actions)
│   │   ├── Baby (milestones, feeding, vaccines)
│   │   ├── My Health (check-in, nutrition, challenges)
│   │   ├── Coach (AI chat — premium)
│   │   └── Community (posts, categories)
│   ├── settings (modal/stack)
│   └── paywall (modal)
```

### Auth Gating

`app/index.tsx` evaluates:
1. `isLoading` → render null (splash)
2. `!isAuthenticated` → `/(auth)/welcome`
3. `!onboarding_completed` → `/(onboarding)`
4. else → `/(app)/(tabs)`

Premium features gate via `usePremiumGate()` hook checking RevenueCat entitlements.

---

## 4. Authentication Flow

```
┌──────────┐    signUp/signIn     ┌──────────────┐
│  Client  │ ──────────────────►  │ Supabase Auth │
└──────────┘                      └──────┬───────┘
     ▲                                     │
     │         JWT + refresh token         │
     │         stored in SecureStore       ▼
     │                              ┌──────────────┐
     │                              │ profiles row  │ (auto-created via trigger)
     │                              └──────────────┘
     │
     └── useAuthListener() syncs session → Zustand authStore
```

### Flow Details

1. **Sign Up** — `supabase.auth.signUp()` with `full_name` metadata → trigger creates `profiles` row.
2. **Sign In** — `signInWithPassword()` → session persisted in `expo-secure-store`.
3. **Session Refresh** — Supabase client auto-refreshes; `onAuthStateChange` updates Zustand.
4. **Sign Out** — Clears session, resets auth + subscription stores, redirects to welcome.
5. **Password Reset** — `resetPasswordForEmail()` → deep link back to app (configure in Supabase dashboard).

### Token Storage

| Platform | Storage |
|----------|---------|
| iOS/Android | `expo-secure-store` (encrypted keychain) |
| Web | Supabase default (localStorage) |

---

## 5. Subscription Architecture

```
┌──────────┐   purchase/restore   ┌─────────────┐
│  Client  │ ◄──────────────────► │ RevenueCat  │
└──────────┘                       └──────┬──────┘
     │                                    │
     │  entitlement check                 │ webhook
     ▼                                    ▼
 subscriptionStore              Supabase profiles.subscription_tier
 (Zustand, in-memory)           (server-side source of truth)
```

### Tiers

| Tier | Entitlements | Price |
|------|-------------|-------|
| Free | Daily tips, basic milestones, 1 challenge, community read | $0 |
| Premium | AI coach, all challenges, meal plans, growth charts | $9.99/mo or $59.99/yr |
| Family | Premium + 2 caregiver accounts | $79.99/yr |

### Implementation

- **Client**: `react-native-purchases` configured on login with `Purchases.logIn(userId)`.
- **Gate**: `usePremiumGate().canAccess(requiresPremium)` used in screens.
- **Paywall**: Modal at `/(app)/paywall` with annual/monthly packages.
- **Server sync**: RevenueCat webhook → Supabase Edge Function updates `profiles.subscription_tier`.
- **Restore**: `restorePurchases()` on paywall + settings.

---

## 6. State Management Architecture

### Zustand (Client State)

| Store | Persists | Purpose |
|-------|----------|---------|
| `authStore` | profile only (MMKV) | Session, user, profile |
| `appStore` | full (MMKV) | Active child, theme, onboarding flag |
| `subscriptionStore` | memory only | Premium status from RevenueCat |
| `offlineStore` | full (MMKV) | Mutation queue for offline sync |

### React Query (Server State)

| Pattern | Usage |
|---------|-------|
| `useQuery` | Children, health logs, milestones, community posts |
| `useMutation` + `onMutate` | Optimistic updates for health logs, routine completions |
| `networkMode: 'offlineFirst'` | Serve cached data when offline |
| AsyncStorage persister | Survive app restarts with stale data |

### Data Flow

```
Screen → useQuery/useMutation → feature API → Supabase
                ↕                              ↕
         React Query cache              Postgres + RLS
                ↕
    Zustand (UI state, active child, theme)
```

---

## 7. API Architecture

### Client → Supabase (Direct)

Most CRUD operations go directly to Supabase with RLS enforcing access:

```typescript
// features/children/api/children-api.ts
const { data } = await supabase.from('children').select('*').eq('user_id', userId);
```

### Client → Edge Functions (Sensitive/Privileged)

| Function | Purpose | Auth |
|----------|---------|------|
| `ai-coach` | OpenAI chat proxy | JWT required, 20 msg/hr rate limit |
| `revenuecat-webhook` | Sync subscription tier | Webhook secret |
| `send-notification` | OneSignal push dispatch | Service role |

### OpenAI Proxy Pattern

The OpenAI API key **never** ships to the client. The `ai-coach` Edge Function:
1. Validates JWT
2. Rate-limits per user
3. Injects child context
4. Calls OpenAI
5. Persists messages to `coach_messages`

### Offline Queue

When `useNetworkStatus().isOffline`:
1. Mutations enqueue to `offlineStore`
2. On reconnect, `syncOfflineQueue()` replays mutations
3. React Query `refetchOnReconnect` refreshes stale queries

---

## 8. Security Architecture

### Authentication & Authorization

- Supabase Auth with email/password (social providers can be added)
- JWT in SecureStore (not AsyncStorage)
- RLS on every user-data table
- Edge Functions validate JWT before processing

### Data Protection

| Concern | Mitigation |
|---------|-----------|
| API keys | Env vars via `.env`; OpenAI key server-side only |
| PII | RLS isolates user data; community supports anonymous posts |
| Tokens | SecureStore on native; auto-refresh with rotation |
| Transport | HTTPS enforced by Supabase SDK |

### Input Validation

- Zod schemas on all form inputs (sign-up, health logs, community posts)
- Server-side `CHECK` constraints on enums and string lengths
- AI coach system prompt prohibits medical diagnosis

### Rate Limiting

- AI coach: 20 messages/hour/user (Edge Function)
- Community posts: 10/hour (implement in Edge Function or RLS function)

### Compliance Considerations

- COPPA: no child accounts; parent-managed data only
- HIPAA: not a medical device; disclaimers on all health content
- GDPR: data export + deletion via Supabase (implement in settings)

### Monitoring

- Sentry for crash reporting + error breadcrumbs
- PostHog for product analytics (no PII in event properties)
- Supabase dashboard for DB audit logs

---

## 9. Feature Roadmap

### Phase 1 — Foundation (Weeks 1–4) ✅ Current

- [x] Project scaffolding + architecture
- [x] Auth flow (sign up, sign in, forgot password)
- [x] Onboarding (add child, set preferences)
- [x] Tab navigation with 5 core screens
- [x] Daily tips + milestone content
- [x] Database schema + RLS
- [x] Dark mode + accessibility basics
- [x] Subscription paywall shell

### Phase 2 — Core Features (Weeks 5–8)

- [ ] Supabase project provisioning + env setup
- [ ] Children CRUD with React Query
- [ ] Mother health daily check-in with charts
- [ ] Growth tracking with percentile curves
- [ ] Vaccination schedule (CDC/WHO templates by region)
- [ ] Exercise challenge enrollment + streak tracking
- [ ] Daily routine builder + push reminders
- [ ] RevenueCat integration + webhook sync

### Phase 3 — Premium & AI (Weeks 9–12)

- [ ] AI coach full integration (streaming responses)
- [ ] Personalized daily guidance engine (child age + mom goals)
- [ ] Nutrition meal plan generator
- [ ] Postpartum recovery timeline (week-by-week)
- [ ] OneSignal push notifications (vaccines, routines, tips)
- [ ] Offline sync queue implementation

### Phase 4 — Community & Growth (Weeks 13–16)

- [ ] Community posts, comments, likes (live Supabase)
- [ ] Content moderation pipeline
- [ ] Referral program
- [ ] App Store / Play Store submission
- [ ] Detox E2E test suite on CI
- [ ] Performance profiling + bundle optimization

### Phase 5 — Scale (Weeks 17–24)

- [ ] Family plan (multi-caregiver access)
- [ ] Localization (ES, FR, PT, HI)
- [ ] Pediatrician export (PDF growth + vaccine records)
- [ ] Puberty & teen guidance content (extends to adulthood)
- [ ] Widget support (iOS/Android daily tip)
- [ ] Wearable integration (sleep tracking)

---

## Getting Started

```bash
# Install dependencies
npm install

# Copy environment template
cp .env.example .env

# Start development
npx expo start

# Run unit tests
npm test

# Apply database migrations
npx supabase db push
```

## Environment Setup Checklist

- [ ] Create Supabase project → add URL + anon key to `.env`
- [ ] Run `001_initial_schema.sql` migration
- [ ] Deploy `ai-coach` Edge Function with `OPENAI_API_KEY` secret
- [ ] Create RevenueCat project → add iOS/Android keys
- [ ] Create OneSignal app → add app ID to `app.json`
- [ ] Create PostHog project → add API key
- [ ] Create Sentry project → add DSN
- [ ] Configure EAS Build for App Store / Play Store
