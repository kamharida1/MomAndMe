import type { BreastfeedingStatus, DeliveryType } from '@/features/onboarding/types/mother-profile';

export const DELIVERY_TYPE_OPTIONS: { value: DeliveryType; label: string }[] = [
  { value: 'vaginal', label: 'Vaginal' },
  { value: 'cesarean', label: 'C-section' },
  { value: 'other', label: 'Other' },
];

export const BREASTFEEDING_OPTIONS: { value: BreastfeedingStatus; label: string; hint?: string }[] = [
  { value: 'exclusive', label: 'Exclusive', hint: 'Breast milk only' },
  { value: 'mixed', label: 'Mixed', hint: 'Breast + formula' },
  { value: 'formula', label: 'Formula', hint: 'Formula feeding' },
  { value: 'weaning', label: 'Weaning', hint: 'Transitioning off breast' },
  { value: 'not_applicable', label: 'N/A', hint: 'Not breastfeeding' },
];
