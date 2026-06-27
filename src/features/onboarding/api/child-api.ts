import { supabase } from '@/core/lib/supabase';
import { useAppStore } from '@/core/stores';
import type { Child } from '@/core/types/database';
import type { AddChildForm } from '@/features/onboarding/types/add-child';

function parseOptionalNumber(value: string): number | null {
  const trimmed = value.trim();
  if (!trimmed) return null;
  const num = Number(trimmed);
  return Number.isFinite(num) ? num : null;
}

export const childOnboardingApi = {
  async save(userId: string, form: AddChildForm): Promise<Child> {
    const payload = {
      user_id: userId,
      name: form.name.trim(),
      birth_date: form.birthDate.trim(),
      gender: form.gender,
      birth_weight_kg: parseOptionalNumber(form.birthWeightKg),
      birth_height_cm: parseOptionalNumber(form.birthHeightCm),
      avatar_url: null,
    };

    const { data, error } = await supabase.from('children').insert(payload).select().single();
    if (error) throw error;

    const child = data as Child;
    const { children, setChildren, setActiveChildId } = useAppStore.getState();
    setChildren([...children, child]);
    setActiveChildId(child.id);
    return child;
  },
};
