import { supabase } from '@/core/lib/supabase';
import { env } from '@/core/config';
import { RESOURCE_LIMITS } from '@/core/limits';
import type { AppNotification } from '@/features/dashboard/data/mock-notifications';
import { parseNotificationList } from '@/shared/utils/safe-api';

export const notificationsApi = {
  isRemoteEnabled(): boolean {
    return Boolean(env.supabaseUrl && env.supabaseAnonKey);
  },

  async list(): Promise<AppNotification[]> {
    if (!this.isRemoteEnabled()) return [];

    const { data, error } = await supabase
      .from('notifications')
      .select('id, title, body, type, created_at, is_read, action_url')
      .eq('channel', 'in_app')
      .is('deleted_at', null)
      .order('created_at', { ascending: false })
      .limit(RESOURCE_LIMITS.NOTIFICATIONS_API_PAGE);

    if (error) throw error;
    return parseNotificationList(data);
  },

  async markRead(id: string): Promise<void> {
    const { error } = await supabase
      .from('notifications')
      .update({ is_read: true, read_at: new Date().toISOString() })
      .eq('id', id);
    if (error) throw error;
  },

  async markAllRead(): Promise<void> {
    const { error } = await supabase
      .from('notifications')
      .update({ is_read: true, read_at: new Date().toISOString() })
      .eq('channel', 'in_app')
      .eq('is_read', false)
      .is('deleted_at', null);
    if (error) throw error;
  },

  async remove(id: string): Promise<void> {
    const { error } = await supabase
      .from('notifications')
      .update({ deleted_at: new Date().toISOString() })
      .eq('id', id);
    if (error) throw error;
  },
};
