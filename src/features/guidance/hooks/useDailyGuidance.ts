import { useCallback, useEffect, useMemo, useState } from 'react';
import { useAppStore, useAuthStore } from '@/core/stores';
import { guidanceApi } from '@/features/guidance/api/guidance-api';
import { gamificationApi } from '@/features/gamification/api/gamification-api';
import type { ActivityResult } from '@/features/gamification/types';
import { buildOfflineGuidance } from '@/features/guidance/lib/offline-guidance';
import type { DailyGuidanceItem, DailyGuidancePlan } from '@/features/guidance/types';
import { getLifeStage, getPostpartumWeek } from '@/shared/utils/age';

function toOfflinePlan(childId: string | undefined, items: ReturnType<typeof buildOfflineGuidance>): {
  plan: DailyGuidancePlan;
  items: DailyGuidanceItem[];
} {
  const today = new Date().toISOString().slice(0, 10);
  const planId = `local-plan-${today}`;
  return {
    plan: {
      id: planId,
      user_id: 'local',
      child_id: childId ?? null,
      guidance_date: today,
      generated_by: 'rules',
      context_snapshot: {},
      notification_scheduled_at: null,
    },
    items: items.map((item, index) => ({
      id: `local-item-${index}`,
      plan_id: planId,
      audience: item.audience,
      mother_category: item.mother_category,
      child_category: item.child_category,
      catalog_id: item.id,
      title: item.title,
      body: item.body,
      action_url: item.action_url,
      sort_order: index,
      is_completed: false,
      completed_at: null,
    })),
  };
}

export function useDailyGuidance(childId?: string, birthDate?: string) {
  const user = useAuthStore((s) => s.user);
  const profile = useAuthStore((s) => s.profile);
  const onboardingGoals = useAppStore((s) => s.onboardingGoals);
  const [plan, setPlan] = useState<DailyGuidancePlan | null>(null);
  const [items, setItems] = useState<DailyGuidanceItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastReward, setLastReward] = useState<ActivityResult | null>(null);

  const lifeStage = birthDate ? getLifeStage(birthDate) : 'newborn';
  const weeksPostpartum = profile?.delivery_date
    ? getPostpartumWeek(profile.delivery_date)
    : null;

  const motherItems = useMemo(
    () => items.filter((i) => i.audience === 'mother'),
    [items]
  );
  const childItems = useMemo(
    () => items.filter((i) => i.audience === 'child'),
    [items]
  );
  const completedCount = items.filter((i) => i.is_completed).length;

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      if (guidanceApi.isRemoteEnabled() && user?.id) {
        const data = await guidanceApi.getOrGenerateToday(
          childId,
          onboardingGoals.length ? onboardingGoals : undefined
        );
        setPlan(data.plan);
        setItems(data.items);
      } else if (birthDate) {
        const offline = buildOfflineGuidance(lifeStage, weeksPostpartum, onboardingGoals);
        const mapped = toOfflinePlan(childId, offline);
        setPlan(mapped.plan);
        setItems(mapped.items);
      } else {
        setPlan(null);
        setItems([]);
      }
    } catch (err) {
      if (birthDate) {
        const offline = buildOfflineGuidance(lifeStage, weeksPostpartum, onboardingGoals);
        const mapped = toOfflinePlan(childId, offline);
        setPlan(mapped.plan);
        setItems(mapped.items);
        setError(null);
      } else {
        setError(err instanceof Error ? err.message : 'Could not load guidance');
      }
    } finally {
      setLoading(false);
    }
  }, [birthDate, childId, lifeStage, onboardingGoals, user?.id, weeksPostpartum]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const toggleItem = useCallback(
    async (itemId: string, completed: boolean) => {
      setItems((prev) =>
        prev.map((item) =>
          item.id === itemId
            ? { ...item, is_completed: completed, completed_at: completed ? new Date().toISOString() : null }
            : item
        )
      );

      if (!itemId.startsWith('local-') && guidanceApi.isRemoteEnabled()) {
        try {
          await guidanceApi.markItemComplete(itemId, completed);
          if (completed && gamificationApi.isRemoteEnabled()) {
            const result = await gamificationApi.recordActivity({
              eventType: 'guidance_complete',
              idempotencyKey: `guidance:item:${itemId}`,
              metadata: { guidance_item_id: itemId },
            });
            if (result.xp_earned > 0) {
              setLastReward(result);
            }
          }
        } catch {
          void refresh();
        }
      }
    },
    [refresh]
  );

  const clearLastReward = useCallback(() => setLastReward(null), []);

  return {
    plan,
    items,
    motherItems,
    childItems,
    completedCount,
    totalCount: items.length,
    loading,
    error,
    refresh,
    toggleItem,
    lastReward,
    clearLastReward,
  };
}
