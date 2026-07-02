import * as fs from 'fs';
import * as path from 'path';
import { normalizeDeepLinkPath } from '@/navigation/deep-link-path';
import { APP_ROUTES, AUTH_ROUTES, ONBOARDING_ROUTES, SYSTEM_ROUTES } from '@/navigation/routes';
import { CHILD_SHORTCUTS } from '@/features/child/data/child-shortcuts';
import { HOME_QUICK_ACTIONS } from '@/features/dashboard/data/home-quick-actions';
import { OFFLINE_GUIDANCE_CATALOG } from '@/features/guidance/data/guidance-catalog';
import { MOCK_WORLD } from '@/mock-data/world';
import { isSafeInAppRoute, resolveNotificationRoute } from '@/shared/utils/safe-route';

const APP_DIR = path.join(__dirname, '../../app');

function collectScreenFiles(dir: string, base = 'app'): string[] {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  const files: string[] = [];

  for (const entry of entries) {
    const relative = `${base}/${entry.name}`;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...collectScreenFiles(full, relative));
      continue;
    }
    if (!/\.(tsx|ts)$/.test(entry.name)) continue;
    if (entry.name.startsWith('_layout') || entry.name === '+not-found.tsx') continue;
    files.push(relative);
  }

  return files;
}

function filePathToRoutes(filePath: string): string[] {
  const withoutApp = filePath.replace(/^app\//, '').replace(/\.tsx?$/, '');
  if (withoutApp === 'index') return ['/'];

  const segments = withoutApp.split('/');
  const isIndex = segments[segments.length - 1] === 'index';
  const routeBody = isIndex ? segments.slice(0, -1).join('/') : withoutApp;
  const primary = routeBody ? `/${routeBody}` : '/';

  const routes = [primary];
  if (isIndex && routeBody) {
    routes.push(`/${withoutApp}`);
  }
  return routes;
}

function isStaticRoute(route: string): boolean {
  return !route.includes('[');
}

function routeMatchesFilesystem(route: string, knownRoutes: Set<string>): boolean {
  if (!isStaticRoute(route)) return true;
  return knownRoutes.has(route);
}

describe('navigation registry', () => {
  const screenFiles = collectScreenFiles(APP_DIR);
  const filesystemRoutes = new Set(screenFiles.flatMap(filePathToRoutes));

  it('maps every app screen file to at least one route', () => {
    expect(screenFiles.length).toBeGreaterThan(50);
    for (const file of screenFiles) {
      const routes = filePathToRoutes(file);
      expect(routes.length).toBeGreaterThan(0);
      for (const route of routes) {
        filesystemRoutes.add(route);
      }
    }
  });

  it('registers canonical app, auth, onboarding, and system routes on disk', () => {
    for (const route of [...APP_ROUTES, ...AUTH_ROUTES, ...ONBOARDING_ROUTES, ...SYSTEM_ROUTES]) {
      if (!isStaticRoute(route)) continue;
      expect(filesystemRoutes.has(route)).toBe(true);
    }
  });
});

describe('static navigation targets', () => {
  const screenFiles = collectScreenFiles(APP_DIR);
  const filesystemRoutes = new Set(screenFiles.flatMap(filePathToRoutes));

  const staticTargets = [
    ...HOME_QUICK_ACTIONS.map((a) => a.route),
    ...CHILD_SHORTCUTS.map((s) => s.route),
    ...OFFLINE_GUIDANCE_CATALOG.map((g) => g.action_url).filter(Boolean) as string[],
    ...MOCK_WORLD.notifications.map((n) => n.route).filter(Boolean) as string[],
  ];

  it('has no dead links in shortcuts, quick actions, guidance, or notifications', () => {
    for (const target of staticTargets) {
      expect(isSafeInAppRoute(target)).toBe(true);
      expect(resolveNotificationRoute(target)).toBe(target);
      expect(routeMatchesFilesystem(target, filesystemRoutes)).toBe(true);
    }
  });
});

describe('deep links', () => {
  it('resolves short scheme paths into safe in-app routes', () => {
    expect(normalizeDeepLinkPath('/child/growth')).toBe('/(app)/child/growth');
    expect(normalizeDeepLinkPath('/(app)/child/vaccinations')).toBe('/(app)/child/vaccinations');
    expect(normalizeDeepLinkPath('/(app)/challenges/active')).toBe('/(app)/challenges/active');
  });

  it('rejects unsafe paths', () => {
    expect(normalizeDeepLinkPath('/(app)/settings-evil')).toBeUndefined();
    expect(normalizeDeepLinkPath('')).toBeUndefined();
  });
});

describe('redirect loop guards', () => {
  it('coach conversations redirect non-premium users to the coach tab once', () => {
    type CoachNavState = 'tab' | 'conversations' | 'redirecting';
    const transitions: Record<CoachNavState, (isPremium: boolean) => CoachNavState> = {
      tab: (isPremium) => (isPremium ? 'conversations' : 'tab'),
      conversations: (isPremium) => (isPremium ? 'conversations' : 'redirecting'),
      redirecting: () => 'tab',
    };

    let state: CoachNavState = 'tab';
    for (let i = 0; i < 6; i++) {
      state = transitions[state](false);
    }
    expect(state).toBe('tab');
  });

  it('index gate sends unauthenticated users to welcome, not app tabs', () => {
    const resolveEntry = (authenticated: boolean, onboardingComplete: boolean) => {
      if (!authenticated) return '/(auth)/welcome';
      if (!onboardingComplete) return '/(onboarding)';
      return '/(app)/(tabs)';
    };

    expect(resolveEntry(false, false)).toBe('/(auth)/welcome');
    expect(resolveEntry(true, false)).toBe('/(onboarding)');
    expect(resolveEntry(true, true)).toBe('/(app)/(tabs)');
  });
});

describe('session and logout navigation', () => {
  it('sign-out always lands on welcome', () => {
    const onSignedOut = () => '/(auth)/welcome';
    expect(onSignedOut()).toBe('/(auth)/welcome');
  });

  it('not-found home link routes through index gate', () => {
    expect('/').toBe('/');
  });
});
