import { useEffect, useMemo, useState } from 'react';
import { useAuthStore } from '@/core/stores';
import { RESOURCE_LIMITS } from '@/core/limits';
import { shouldUseMockData } from '@/core/config/mock-data';
import { notificationsApi } from '@/features/dashboard/api/notifications-api';
import {
  MOCK_NOTIFICATIONS,
  type AppNotification,
} from '@/features/dashboard/data/mock-notifications';
import {
  capNotifications,
  countUnreadNotifications,
  groupNotificationsByDate,
} from '@/features/dashboard/lib/notification-inbox';

function useNotificationItems(userId?: string) {
  const [items, setItems] = useState<AppNotification[]>([]);
  const [status, setStatus] = useState<'idle' | 'loading' | 'loaded' | 'error'>('idle');

  const refresh = async () => {
    const useMockFallback = shouldUseMockData();

    if (!userId || !notificationsApi.isRemoteEnabled()) {
      setItems(useMockFallback ? capNotifications(MOCK_NOTIFICATIONS) : []);
      setStatus('loaded');
      return;
    }

    setStatus('loading');
    try {
      const rows = await notificationsApi.list();
      setItems(capNotifications(rows));
      setStatus('loaded');
    } catch {
      setItems(useMockFallback ? capNotifications(MOCK_NOTIFICATIONS) : []);
      setStatus('error');
    }
  };

  useEffect(() => {
    void refresh();
  }, [userId]);

  return { items, setItems, status, refresh };
}

export function useNotifications() {
  const userId = useAuthStore((state) => state.user?.id);
  const { items, setItems, status, refresh } = useNotificationItems(userId);

  const unreadCount = useMemo(() => countUnreadNotifications(items), [items]);

  const grouped = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return groupNotificationsByDate(items, today.getTime());
  }, [items]);

  const markRead = async (id: string) => {
    setItems((prev) => capNotifications(prev.map((n) => (n.id === id ? { ...n, read: true } : n))));
    if (!notificationsApi.isRemoteEnabled() || !userId) return;
    try {
      await notificationsApi.markRead(id);
    } catch {
      void refresh();
    }
  };

  const markReadOptimistic = (id: string) => {
    let previous: AppNotification[] = [];
    setItems((prev) => {
      previous = prev;
      return capNotifications(prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
    });
    if (notificationsApi.isRemoteEnabled() && userId) {
      void notificationsApi.markRead(id).catch(() => setItems(previous));
    }
    return { rollback: () => setItems(previous) };
  };

  const markAllRead = async () => {
    setItems((prev) => capNotifications(prev.map((n) => ({ ...n, read: true }))));
    if (!notificationsApi.isRemoteEnabled() || !userId) return;
    try {
      await notificationsApi.markAllRead();
    } catch {
      void refresh();
    }
  };

  const remove = async (id: string) => {
    setItems((prev) => capNotifications(prev.filter((n) => n.id !== id)));
    if (!notificationsApi.isRemoteEnabled() || !userId) return;
    try {
      await notificationsApi.remove(id);
    } catch {
      void refresh();
    }
  };

  return {
    items,
    grouped,
    unreadCount,
    status,
    refresh,
    markRead,
    markReadOptimistic,
    markAllRead,
    remove,
    allRead: unreadCount === 0,
  };
}
