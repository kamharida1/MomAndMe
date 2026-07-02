import { useMemo } from 'react';
import { useAppStore } from '@/core/stores';
import { resolveActiveChild } from '@/features/children/lib/display-children';
import type { Child } from '@/core/types/database';

export function useActiveChild(): Child | null {
  const children = useAppStore((s) => s.children);
  const activeChildId = useAppStore((s) => s.activeChildId);

  return useMemo(
    () => resolveActiveChild(children, activeChildId),
    [children, activeChildId]
  );
}
