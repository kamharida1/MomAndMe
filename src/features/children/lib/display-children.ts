import { allowDemoSibling } from '@/core/config/mock-data';
import { buildDemoSibling, DEMO_SIBLING_ID } from '@/features/children/data/demo-children';
import type { Child } from '@/core/types/database';

/** Appends a local demo sibling when only one real child exists (dev preview only). */
export function resolveDisplayChildren(children: Child[]): Child[] {
  if (!allowDemoSibling()) return children;
  if (children.length === 0) return children;
  if (children.length > 1) return children;
  if (children.some((c) => c.id === DEMO_SIBLING_ID)) return children;
  const primary = children[0];
  if (!primary) return children;
  return [primary, buildDemoSibling(primary)];
}

export function resolveActiveChild(children: Child[], activeChildId: string | null): Child | null {
  const display = resolveDisplayChildren(children);
  if (activeChildId) {
    return display.find((child) => child.id === activeChildId) ?? display[0] ?? null;
  }
  return display[0] ?? null;
}
