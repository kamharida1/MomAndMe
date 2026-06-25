import { differenceInDays, differenceInMonths, differenceInYears } from 'date-fns';

export function getChildAge(birthDate: string) {
  const birth = new Date(birthDate);
  const now = new Date();
  const years = differenceInYears(now, birth);
  const months = differenceInMonths(now, birth) % 12;
  const days = differenceInDays(now, birth);

  if (years > 0) return { label: `${years}y ${months}m`, years, months, days };
  if (months > 0) return { label: `${months} months`, years: 0, months, days };
  return { label: `${days} days`, years: 0, months: 0, days };
}

export function getLifeStage(birthDate: string): 'newborn' | 'infant' | 'toddler' | 'preschool' | 'school_age' | 'preteen' | 'teen' {
  const { years, months } = getChildAge(birthDate);
  const totalMonths = years * 12 + months;

  if (totalMonths < 1) return 'newborn';
  if (totalMonths < 12) return 'infant';
  if (totalMonths < 36) return 'toddler';
  if (years < 5) return 'preschool';
  if (years < 12) return 'school_age';
  if (years < 13) return 'preteen';
  return 'teen';
}

export function getPostpartumWeek(deliveryDate: string) {
  const days = differenceInDays(new Date(), new Date(deliveryDate));
  return Math.max(1, Math.ceil(days / 7));
}

export function formatDate(date: string) {
  return new Date(date).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}
