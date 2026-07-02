export const PREMIUM_FEATURES = [
  'Unlimited AI parenting coach',
  'Advanced exercise challenges',
  'Personalized meal plans',
  'Priority community support',
  'Growth percentile charts',
  'Family sharing (up to 2 caregivers)',
] as const;

export const PLAN_PRICES = {
  monthly: { label: 'Monthly', price: '$9.99/mo', productId: 'mama_me_premium_monthly' },
  annual: { label: 'Annual', price: '$59.99/yr', subprice: '$4.99/mo', productId: 'mama_me_premium_annual', bestValue: true },
  family: { label: 'Family Annual', price: '$79.99/yr', subprice: '2 caregivers', productId: 'mama_me_family_annual' },
} as const;

export type PlanTier = 'free' | 'premium' | 'family';

export const COMPARISON_ROWS: {
  feature: string;
  free: boolean | string;
  premium: boolean | string;
  family: boolean | string;
}[] = [
  { feature: 'Child tracking & milestones', free: true, premium: true, family: true },
  { feature: 'Daily tips & tasks', free: true, premium: true, family: true },
  { feature: 'AI parenting coach', free: 'Limited', premium: true, family: true },
  { feature: 'Personalized meal plans', free: false, premium: true, family: true },
  { feature: 'Premium challenges', free: false, premium: true, family: true },
  { feature: 'Growth percentile charts', free: false, premium: true, family: true },
  { feature: 'Family sharing', free: false, premium: false, family: '2 seats' },
];

export const PREMIUM_BENEFITS = [
  'Unlimited AI coach conversations',
  'All premium challenges & meal plans',
  'Advanced growth charts with percentiles',
  'Priority support',
] as const;

export const FAMILY_BENEFITS = [
  'Everything in Premium',
  'Invite a co-parent or caregiver',
  'Shared child profiles & tracking',
  'Up to 2 caregiver seats',
] as const;
