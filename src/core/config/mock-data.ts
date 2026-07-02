import { env, isProduction } from '@/core/config';

/** Demo/mock data only when developing locally without a Supabase backend. */
export function shouldUseMockData(): boolean {
  if (isProduction || env.appEnv === 'staging') return false;
  return !env.supabaseUrl || !env.supabaseAnonKey;
}

export function allowDemoSibling(): boolean {
  return shouldUseMockData();
}

/** Runs a mock seeder only in local demo mode. */
export function runMockSeed(seeder: () => void): void {
  if (!shouldUseMockData()) return;
  seeder();
}
