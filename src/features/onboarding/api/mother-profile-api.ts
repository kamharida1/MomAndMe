import { supabase } from '@/core/lib/supabase';
import type {
  MotherProfileForm,
  MotherProfileRecord,
} from '@/features/onboarding/types/mother-profile';
import { calculateWeeksPostpartum } from '@/features/onboarding/validation/mother-profile';

function parseOptionalNumber(value: string): number | null {
  const trimmed = value.trim();
  if (!trimmed) return null;
  const num = Number(trimmed);
  return Number.isFinite(num) ? num : null;
}

function recordToForm(
  record: MotherProfileRecord | null,
  deliveryDateFromProfile?: string | null
): MotherProfileForm {
  if (!record) {
    return {
      deliveryType: null,
      deliveryDate: deliveryDateFromProfile ?? '',
      breastfeedingStatus: null,
      weeksPostpartum: '',
      heightCm: '',
      prePregnancyWeightKg: '',
    };
  }

  const deliveryDate = deliveryDateFromProfile ?? '';
  const autoWeeks =
    record.weeks_postpartum ??
    (deliveryDate ? calculateWeeksPostpartum(deliveryDate) : null);

  return {
    deliveryType: record.delivery_type,
    deliveryDate,
    breastfeedingStatus: record.breastfeeding_status,
    weeksPostpartum: autoWeeks != null ? String(autoWeeks) : '',
    heightCm: record.height_cm != null ? String(record.height_cm) : '',
    prePregnancyWeightKg:
      record.pre_pregnancy_weight_kg != null ? String(record.pre_pregnancy_weight_kg) : '',
  };
}

export const motherProfileApi = {
  async load(userId: string): Promise<MotherProfileForm> {
    const [{ data: mother, error: motherError }, { data: profile, error: profileError }] =
      await Promise.all([
        supabase.from('mothers').select('*').eq('id', userId).maybeSingle(),
        supabase.from('profiles').select('delivery_date').eq('id', userId).maybeSingle(),
      ]);

    if (motherError && motherError.code !== 'PGRST116') throw motherError;
    if (profileError && profileError.code !== 'PGRST116') throw profileError;

    return recordToForm(mother as MotherProfileRecord | null, profile?.delivery_date ?? null);
  },

  async save(userId: string, form: MotherProfileForm): Promise<void> {
    const deliveryDate = form.deliveryDate.trim() || null;
    const weeksFromForm = parseOptionalNumber(form.weeksPostpartum);
    const weeksAuto = deliveryDate ? calculateWeeksPostpartum(deliveryDate) : null;

    const motherPayload = {
      id: userId,
      delivery_type: form.deliveryType,
      breastfeeding_status: form.breastfeedingStatus,
      weeks_postpartum: weeksFromForm ?? weeksAuto,
      height_cm: parseOptionalNumber(form.heightCm),
      pre_pregnancy_weight_kg: parseOptionalNumber(form.prePregnancyWeightKg),
    };

    const { error: motherError } = await supabase.from('mothers').upsert(motherPayload);
    if (motherError) throw motherError;

    if (deliveryDate) {
      const { error: profileError } = await supabase
        .from('profiles')
        .update({ delivery_date: deliveryDate, updated_at: new Date().toISOString() })
        .eq('id', userId);

      if (profileError) throw profileError;
    }
  },
};
