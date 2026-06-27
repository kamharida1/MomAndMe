export type DeliveryType = 'vaginal' | 'cesarean' | 'other';

export type BreastfeedingStatus =
  | 'exclusive'
  | 'mixed'
  | 'formula'
  | 'weaning'
  | 'not_applicable';

export interface MotherProfileForm {
  deliveryType: DeliveryType | null;
  deliveryDate: string;
  breastfeedingStatus: BreastfeedingStatus | null;
  weeksPostpartum: string;
  heightCm: string;
  prePregnancyWeightKg: string;
}

export interface MotherProfileRecord {
  id: string;
  delivery_type: DeliveryType | null;
  breastfeeding_status: BreastfeedingStatus | null;
  weeks_postpartum: number | null;
  height_cm: number | null;
  pre_pregnancy_weight_kg: number | null;
  delivery_date?: string | null;
}

export const EMPTY_MOTHER_PROFILE_FORM: MotherProfileForm = {
  deliveryType: null,
  deliveryDate: '',
  breastfeedingStatus: null,
  weeksPostpartum: '',
  heightCm: '',
  prePregnancyWeightKg: '',
};
