import Constants from 'expo-constants';
import { env } from '@/core/config';

function parseVersion(v: string): number[] {
  return v.split('.').map((n) => parseInt(n, 10) || 0);
}

export function isVersionBelow(current: string, minimum: string): boolean {
  const a = parseVersion(current);
  const b = parseVersion(minimum);
  for (let i = 0; i < Math.max(a.length, b.length); i++) {
    const av = a[i] ?? 0;
    const bv = b[i] ?? 0;
    if (av < bv) return true;
    if (av > bv) return false;
  }
  return false;
}

export function useAppGate() {
  const currentVersion = Constants.expoConfig?.version ?? '1.0.0';
  const needsMaintenance = env.maintenanceMode;
  const needsForceUpdate = isVersionBelow(currentVersion, env.minAppVersion);
  const needsOptionalUpdate =
    !needsForceUpdate && isVersionBelow(currentVersion, env.recommendedAppVersion);

  return {
    needsMaintenance,
    needsForceUpdate,
    needsOptionalUpdate,
    currentVersion,
  };
}
