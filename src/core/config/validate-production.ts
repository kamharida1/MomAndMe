import Constants from 'expo-constants';
import { env, isProduction } from '@/core/config';
import { devWarn } from '@/core/lib/dev-log';

const PLACEHOLDER_EAS_PROJECT_ID = 'your-eas-project-id';

export function getProductionConfigErrors(): string[] {
  if (!isProduction) return [];

  const errors: string[] = [];

  if (!env.supabaseUrl) errors.push('EXPO_PUBLIC_SUPABASE_URL is required');
  if (!env.supabaseAnonKey) errors.push('EXPO_PUBLIC_SUPABASE_ANON_KEY is required');
  if (!env.sentryDsn) errors.push('EXPO_PUBLIC_SENTRY_DSN is recommended for production');

  const projectId = Constants.expoConfig?.extra?.eas?.projectId;
  if (!projectId || projectId === PLACEHOLDER_EAS_PROJECT_ID) {
    errors.push('extra.eas.projectId in app.json must be set to a real EAS project ID');
  }

  return errors;
}

export function assertProductionConfig(): void {
  const errors = getProductionConfigErrors();
  if (errors.length > 0) {
    devWarn('[Config]', 'Production configuration issues:', errors.join('; '));
  }
}
