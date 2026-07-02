# Automated Testing Strategy — Mama & Me

This document defines how we test the Expo app: what to test, where tests live, how external dependencies are mocked, and how to run everything locally and in CI.

## Principles

1. **Test behavior, not implementation** — assert user-visible outcomes and business rules.
2. **Mock every external dependency** — network, native modules, billing, analytics, and storage are never hit in unit/integration tests.
3. **Meaningful coverage only** — thresholds apply to critical modules (auth gates, premium, offline, routing), not blanket 80% line coverage.
4. **Fast feedback first** — unit tests run in &lt;30s; E2E runs on release candidates.

---

## Test pyramid

| Layer | Tool | Location | Speed | Purpose |
|-------|------|----------|-------|---------|
| Unit | Jest + ts-jest | `__tests__/{features,core,shared,utils}/` | Fast | Pure functions, stores, validators |
| Component | Jest + jest-expo + RNTL | `__tests__/components/` | Medium | UI rendering, props, interactions |
| Integration | Jest | `__tests__/integration/` | Medium | Multi-module flows with mocks |
| Navigation | Jest | `__tests__/navigation/` | Fast | Route registry, deep links, gates |
| Offline | Jest | `__tests__/offline/` | Fast | Queue drain, retry, skip-when-offline |
| Performance | Jest | `__tests__/performance/` | Fast | Algorithm budgets (not micro-benchmarks) |
| Accessibility | Jest + RNTL | `__tests__/accessibility/` | Medium | Roles, labels, touch targets |
| Notifications | Jest | `__tests__/notifications/` | Fast | Push tap routing, inbox caps |
| Subscription | Jest | `__tests__/subscription/` | Fast | RevenueCat mapping, super-admin |
| Security | Jest | `__tests__/security/` | Fast | Input safety, route allowlist |
| Stress | Jest | `__tests__/stress/` | Slow | Bounded collections, burst caps |
| E2E | Detox | `e2e/` | Slow | Full app on simulator (release gate) |

---

## Mocking strategy

All external dependencies are mocked in **`jest.setup.ts`**:

| Dependency | Mock |
|------------|------|
| Supabase | `__tests__/test-utils/mocks/supabase-mock.ts` |
| Expo Router | `__tests__/test-utils/mocks/router-mock.ts` |
| AsyncStorage / SecureStore / MMKV | Jest mocks in setup |
| NetInfo | Always-online default; override per test |
| Expo Notifications | Permission + token + response listeners |
| RevenueCat | `react-native-purchases` stub |
| Sentry / PostHog | No-op |
| Expo Linking / Constants | Test URLs + EAS project ID |
| Reanimated | `react-native-reanimated/mock` |
| Safe area | Fixed insets |

**Override in a test file:**

```ts
jest.mock('@/core/hooks/useNetworkStatus', () => ({
  getIsOnline: jest.fn(async () => false),
}));
```

**Component render helper:** `__tests__/test-utils/render.tsx` → `renderWithProviders()`.

---

## What to test (business-critical)

| Area | Must cover |
|------|------------|
| Auth | Session reset on sign-out, navigation gates, token deep links |
| Premium | Fail-closed while loading, RevenueCat → store mapping, super-admin preservation |
| Navigation | All static routes resolve, no dead links, deep-link allowlist |
| Offline | Queue enqueue/dequeue, drain when online, drop unknown types |
| Notifications | Safe `action_url` routing, empty inbox in production |
| Input safety | XSS, traversal, length caps, SQL-ish strings |
| Guidance engine | Scoring, premium filtering, performance budget |
| Child timers | Per-child active IDs, no cross-child bleed |
| Mock data gating | Production never seeds demo data |

**Do not chase coverage on:** mock-data generators, stress harness, pure UI layout, one-line re-exports.

---

## Coverage thresholds (enforced in CI)

Applied only to critical paths in `jest.config.js`:

- `src/shared/utils/safe-route.ts` — ≥85% statements
- `src/features/subscription/lib/premium-access.ts` — 100%
- `src/core/offline/offline-sync.ts` — ≥70%
- `src/navigation/deep-link-path.ts` — ≥80%

Run with: `npm run test:coverage`

---

## Commands (local)

```bash
# Everything (unit + integration; excludes component/a11y)
npm test

# Watch mode
npm run test:watch

# Coverage with thresholds
npm run test:coverage

# By layer
npm run test:unit          # features, core, shared, utils
npm run test:integration
npm run test:navigation
npm run test:offline
npm run test:notifications
npm run test:subscription
npm run test:performance
npm run test:security
npm run test:production
npm run test:stress

# UI layers (jest-expo)
npm run test:component     # components + accessibility

# Static analysis
npm run typecheck
npm run lint

# Full pre-push gate (no E2E)
npm run test:all:local

# E2E (requires dev build on simulator)
npm run test:e2e:ios
npm run test:e2e:android
```

---

## Commands (CI)

GitHub Actions workflow: `.github/workflows/test.yml`

| Job | Command |
|-----|---------|
| Main gate | `npm run typecheck` → `npm run lint` → `npm run test:ci` → `npm run test:component` |
| Matrix suites | `npm run test:navigation`, `test:offline`, etc. |
| E2E (disabled until EAS wired) | `npm run test:e2e:ios` on `macos-latest` |

---

## E2E strategy (Detox)

Config: `.detoxrc.js`, `e2e/config.json`, `e2e/init.ts`

**Flows to automate (priority):**

1. Welcome → sign-in → home (test account)
2. Onboarding complete path
3. Tab navigation (all 5 tabs)
4. Premium paywall → dismiss / restore
5. Push notification cold-start (when EAS project ID set)
6. Sign-out → cannot access app routes

E2E uses **real native build**; Supabase should point at a **staging** project with seeded test user.

---

## Adding a new test

1. Pick the layer folder under `__tests__/`.
2. Name file `*.test.ts` (logic) or `*.test.tsx` (UI).
3. Import from `@/` — mocks are already global.
4. For components, use `renderWithProviders` from `__tests__/test-utils/render`.
5. Run the matching `npm run test:<layer>` script before opening a PR.

---

## Folder map

```
__tests__/
  accessibility/     # a11y roles, labels
  components/        # RNTL component tests
  core/              # offline sync, stores
  features/          # domain unit tests
  integration/       # cross-module flows
  mock-data/         # journey + world generators
  navigation/        # route audit
  notifications/     # push routing
  offline/           # queue drain
  performance/       # algorithm budgets
  production/        # env + mock gating
  security/          # adversarial input
  shared/            # safe-route, prefs
  stress/            # scale limits
  subscription/      # RevenueCat mapping
  test-utils/
    mocks/           # supabase, router
    render.tsx       # provider wrapper
e2e/                 # Detox specs
jest.setup.ts        # global mocks (shared)
jest.setup.unit.ts   # react-native stub (unit/integration only)
jest.config.js       # unit/integration
jest.component.config.js  # component/a11y
```
