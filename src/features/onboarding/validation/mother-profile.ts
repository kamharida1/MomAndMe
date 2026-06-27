import { differenceInWeeks, isValid, parseISO, isFuture } from 'date-fns';
import type { MotherProfileForm } from '@/features/onboarding/types/mother-profile';

export type MotherProfileFieldErrors = Partial<Record<keyof MotherProfileForm, string>>;

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

export function calculateWeeksPostpartum(deliveryDate: string): number | null {
  if (!DATE_PATTERN.test(deliveryDate)) return null;
  const parsed = parseISO(deliveryDate);
  if (!isValid(parsed) || isFuture(parsed)) return null;
  return Math.max(0, differenceInWeeks(new Date(), parsed));
}

export function validateMotherProfileForm(
  form: MotherProfileForm,
  { requireDeliveryDate = false }: { requireDeliveryDate?: boolean } = {}
): MotherProfileFieldErrors {
  const errors: MotherProfileFieldErrors = {};

  if (form.deliveryDate.trim()) {
    if (!DATE_PATTERN.test(form.deliveryDate.trim())) {
      errors.deliveryDate = 'Use format YYYY-MM-DD (e.g. 2026-01-15).';
    } else {
      const parsed = parseISO(form.deliveryDate.trim());
      if (!isValid(parsed)) {
        errors.deliveryDate = 'That date is not valid.';
      } else if (isFuture(parsed)) {
        errors.deliveryDate = 'Delivery date cannot be in the future.';
      }
    }
  } else if (requireDeliveryDate) {
    errors.deliveryDate = 'Delivery date is recommended for personalized guidance.';
  }

  if (form.weeksPostpartum.trim()) {
    const weeks = Number(form.weeksPostpartum);
    if (!Number.isFinite(weeks) || weeks < 0 || weeks > 104) {
      errors.weeksPostpartum = 'Enter weeks between 0 and 104.';
    }
  }

  if (form.heightCm.trim()) {
    const height = Number(form.heightCm);
    if (!Number.isFinite(height) || height < 100 || height > 250) {
      errors.heightCm = 'Enter height in cm (100–250).';
    }
  }

  if (form.prePregnancyWeightKg.trim()) {
    const weight = Number(form.prePregnancyWeightKg);
    if (!Number.isFinite(weight) || weight < 30 || weight > 200) {
      errors.prePregnancyWeightKg = 'Enter weight in kg (30–200).';
    }
  }

  return errors;
}

export function hasValidationErrors(errors: MotherProfileFieldErrors): boolean {
  return Object.keys(errors).length > 0;
}
