import type { ChildAgeContext, MockLifeStage } from '@/mock-data/types';

export function resolveLifeStage(ageMonths: number): MockLifeStage {
  if (ageMonths < 2) return 'newborn';
  if (ageMonths < 12) return 'infant';
  if (ageMonths < 36) return 'toddler';
  if (ageMonths < 156) return 'child';
  return 'teen';
}

export function getChildAgeContext(
  birthDateInput: string,
  options?: { gestationalWeeksAtBirth?: number | null; isPremature?: boolean }
): ChildAgeContext {
  const birthDate = new Date(birthDateInput);
  const now = new Date();
  const ageDays = Math.max(0, Math.floor((now.getTime() - birthDate.getTime()) / (24 * 60 * 60 * 1000)));
  const ageMonths = Math.max(
    0,
    (now.getFullYear() - birthDate.getFullYear()) * 12 + (now.getMonth() - birthDate.getMonth())
  );
  const ageYears = Math.floor(ageMonths / 12);

  const gestationalWeeksAtBirth = options?.gestationalWeeksAtBirth ?? null;
  const isPremature =
    options?.isPremature ?? (gestationalWeeksAtBirth != null && gestationalWeeksAtBirth < 37);

  let correctedAgeMonths = ageMonths;
  if (isPremature && gestationalWeeksAtBirth != null) {
    const weeksEarly = 40 - gestationalWeeksAtBirth;
    correctedAgeMonths = Math.max(0, ageMonths - Math.round((weeksEarly * 30) / 7 / 30));
  }

  return {
    birthDate,
    ageDays,
    ageMonths,
    ageYears,
    lifeStage: resolveLifeStage(correctedAgeMonths),
    isPremature,
    gestationalWeeksAtBirth,
    correctedAgeMonths,
  };
}
