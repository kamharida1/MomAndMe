import PostHog from 'posthog-react-native';
import { env } from '@/core/config';

export const analytics = env.posthogApiKey
  ? new PostHog(env.posthogApiKey, { host: env.posthogHost })
  : ({
      capture: () => {},
      identify: () => {},
      reset: () => {},
    } as unknown as PostHog);

export function initAnalytics() {
  if (env.posthogApiKey) {
    analytics.capture('app_opened', { environment: env.appEnv });
  }
}
