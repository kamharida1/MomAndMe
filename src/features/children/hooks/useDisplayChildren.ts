import { useMemo } from 'react';
import { useAppStore } from '@/core/stores';
import { resolveDisplayChildren } from '@/features/children/lib/display-children';
import type { Child } from '@/core/types/database';

export function useDisplayChildren(): Child[] {
  const children = useAppStore((s) => s.children);
  return useMemo(() => resolveDisplayChildren(children), [children]);
}

export function useHasMultipleDisplayChildren(): boolean {
  return useDisplayChildren().length > 1;
}
