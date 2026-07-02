import { isFuture, isValid, parseISO } from 'date-fns';
import type { AddChildForm } from '@/features/onboarding/types/add-child';
import { sanitizeName, validatePersonName } from '@/shared/utils/input-safety';

export type AddChildFieldErrors = Partial<Record<keyof AddChildForm, string>>;

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

export function validateAddChildForm(form: AddChildForm): AddChildFieldErrors {
  const errors: AddChildFieldErrors = {};

  const nameError = validatePersonName(form.name);
  if (nameError) {
    errors.name = nameError;
  }

  if (!form.birthDate.trim()) {
    errors.birthDate = 'Birth date is required.';
  } else if (!DATE_PATTERN.test(form.birthDate.trim())) {
    errors.birthDate = 'Use format YYYY-MM-DD (e.g. 2026-01-15).';
  } else {
    const parsed = parseISO(form.birthDate.trim());
    if (!isValid(parsed)) {
      errors.birthDate = 'That date is not valid.';
    } else if (isFuture(parsed)) {
      errors.birthDate = 'Birth date cannot be in the future.';
    }
  }

  if (form.birthWeightKg.trim()) {
    const weight = Number(form.birthWeightKg);
    if (!Number.isFinite(weight) || weight <= 0 || weight > 10) {
      errors.birthWeightKg = 'Enter birth weight in kg (0.5–10).';
    }
  }

  if (form.birthHeightCm.trim()) {
    const height = Number(form.birthHeightCm);
    if (!Number.isFinite(height) || height < 20 || height > 70) {
      errors.birthHeightCm = 'Enter birth length in cm (20–70).';
    }
  }

  return errors;
}

export function hasAddChildErrors(errors: AddChildFieldErrors): boolean {
  return Object.keys(errors).length > 0;
}
