import { navigateFromNotificationData } from '@/features/notifications/lib/push-routing';
import { mockRouter, resetRouterMocks } from '../test-utils/mocks/router-mock';

describe('push notification routing', () => {
  beforeEach(() => {
    resetRouterMocks();
  });

  it('does not navigate when user is signed out', () => {
    const route = navigateFromNotificationData(
      { action_url: '/(app)/child/growth' },
      { isAuthenticated: false }
    );
    expect(route).toBeUndefined();
    expect(mockRouter.push).not.toHaveBeenCalled();
  });

  it('navigates to safe in-app route on tap', () => {
    const route = navigateFromNotificationData(
      { action_url: '/(app)/child/vaccinations' },
      { isAuthenticated: true }
    );
    expect(route).toBe('/(app)/child/vaccinations');
    expect(mockRouter.push).toHaveBeenCalledWith('/(app)/child/vaccinations');
  });

  it('rejects unsafe notification URLs', () => {
    const route = navigateFromNotificationData(
      { action_url: '/(app)/settings-evil' },
      { isAuthenticated: true }
    );
    expect(route).toBeUndefined();
    expect(mockRouter.push).not.toHaveBeenCalled();
  });
});
