import * as Sentry from '@sentry/react-native';
import { env, isProduction } from '@/core/config';

export function initErrorMonitoring() {
  if (!env.sentryDsn) return;

  Sentry.init({
    dsn: env.sentryDsn,
    environment: env.appEnv,
    enabled: isProduction,
    tracesSampleRate: isProduction ? 0.2 : 1.0,
    attachStacktrace: true,
  });
}

export function captureError(error: unknown, context?: Record<string, unknown>) {
  if (env.sentryDsn) {
    Sentry.captureException(error, { extra: context });
  }
  if (__DEV__) {
    console.error('[Error]', error, context);
  }
}

export { Sentry };
