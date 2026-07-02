import { useAppStore } from '@/core/stores';
import { findMockChildProfile, getMockChild } from '@/mock-data/personas';
import type { MockChildProfile } from '@/mock-data/types';

export function resolveChildProfileForSeed(childId: string): MockChildProfile {
  const child = useAppStore.getState().children.find((c) => c.id === childId);
  const catalog = getMockChild(childId);
  if (catalog) return catalog;

  const notes = child?.notes ?? null;
  const gestationalMatch = notes?.match(/(\d{2})\s*weeks?/i);
  const gestationalWeeksAtBirth = gestationalMatch ? Number(gestationalMatch[1]) : null;
  const isPremature =
    notes?.toLowerCase().includes('premature') ||
    (gestationalWeeksAtBirth != null && gestationalWeeksAtBirth < 37);

  const base = findMockChildProfile(
    childId,
    child?.birth_date ?? new Date().toISOString().slice(0, 10),
    child?.name ?? 'Child'
  );

  return {
    ...base,
    notes: notes ?? base.notes,
    gestationalWeeksAtBirth: gestationalWeeksAtBirth ?? base.gestationalWeeksAtBirth,
    isPremature: isPremature || base.isPremature,
    twinGroupId: base.twinGroupId ?? (notes?.toLowerCase().includes('twin') ? `twin-${childId}` : null),
  };
}
