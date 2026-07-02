import { isFuture, isValid, parseISO } from 'date-fns';

export const INPUT_LIMITS = {
  NAME_MAX: 80,
  NOTES_MAX: 500,
  POST_MAX: 500,
  COMMENT_MAX: 500,
  COACH_MESSAGE_MAX: 4000,
} as const;

const ISO_DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const CONTROL_CHARS = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g;

/** Strip control characters and enforce max length for display/storage. */
export function sanitizeText(value: string, maxLength: number): string {
  return value.replace(CONTROL_CHARS, '').slice(0, maxLength);
}

export function sanitizeName(value: string): string {
  return sanitizeText(value.trim(), INPUT_LIMITS.NAME_MAX);
}

export function validatePersonName(value: string): string | undefined {
  const trimmed = sanitizeName(value);
  if (!trimmed) return "Please enter a name.";
  if (trimmed.length < 1) return 'Name is too short.';
  return undefined;
}

export function validateIsoDateField(
  value: string,
  { allowFuture = false, required = true }: { allowFuture?: boolean; required?: boolean } = {}
): string | undefined {
  const trimmed = value.trim();
  if (!trimmed) {
    return required ? 'Date is required.' : undefined;
  }
  if (!ISO_DATE_PATTERN.test(trimmed)) {
    return 'Use format YYYY-MM-DD (e.g. 2026-01-15).';
  }
  const parsed = parseISO(trimmed);
  if (!isValid(parsed)) {
    return 'That date is not valid.';
  }
  if (!allowFuture && isFuture(parsed)) {
    return 'Date cannot be in the future.';
  }
  return undefined;
}

export type ParsedMetric =
  | { status: 'empty' }
  | { status: 'invalid' }
  | { status: 'valid'; value: number };

export function parseBoundedNumber(
  raw: string,
  { min, max }: { min: number; max: number }
): ParsedMetric {
  const trimmed = raw.trim();
  if (!trimmed) return { status: 'empty' };
  const value = Number(trimmed);
  if (!Number.isFinite(value) || value < min || value > max) {
    return { status: 'invalid' };
  }
  return { status: 'valid', value };
}

export function clampInt(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, Math.round(value)));
}
