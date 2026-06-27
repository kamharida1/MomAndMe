import { env, isProduction } from '@/core/config';
import { isExpoGo } from '@/core/lib/runtime';

export function initErrorMonitoring() {
  if (isExpoGo || !env.sentryDsn) return;

  void import('@sentry/react-native').then((Sentry) => {
    Sentry.init({
      dsn: env.sentryDsn,
      environment: env.appEnv,
      enabled: isProduction,
      tracesSampleRate: isProduction ? 0.2 : 1.0,
      attachStacktrace: true,
    });
  });
}

export function captureError(error: unknown, context?: Record<string, unknown>) {
  if (!isExpoGo && env.sentryDsn) {
    void import('@sentry/react-native').then((Sentry) => {
      Sentry.captureException(error, { extra: context });
    });
  }
  if (__DEV__) {
    console.error('[Error]', error, context);
  }
}
