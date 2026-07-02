import { supabase } from '@/core/lib/supabase';
import { useAppStore } from '@/core/stores';
import type { Child } from '@/core/types/database';
import type { AddChildForm } from '@/features/onboarding/types/add-child';
import { sanitizeName } from '@/shared/utils/input-safety';

function parseOptionalNumber(value: string): number | null {
  const trimmed = value.trim();
  if (!trimmed) return null;
  const num = Number(trimmed);
  return Number.isFinite(num) ? num : null;
}

export function childToForm(child: Child): AddChildForm {
  return {
    name: child.name,
    birthDate: child.birth_date,
    gender: child.gender,
    birthWeightKg: child.birth_weight_kg?.toString() ?? '',
    birthHeightCm: child.birth_height_cm?.toString() ?? '',
    avatarUri: child.avatar_url,
  };
}

export const childrenApi = {
  async list(userId: string): Promise<Child[]> {
    const { data, error } = await supabase
      .from('children')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: true });

    if (error) throw error;
    return (data ?? []) as Child[];
  },

  async get(childId: string): Promise<Child | null> {
    const { data, error } = await supabase.from('children').select('*').eq('id', childId).maybeSingle();
    if (error) throw error;
    return data as Child | null;
  },

  async syncToStore(userId: string): Promise<Child[]> {
    const children = await this.list(userId);
    const { setChildren, activeChildId, setActiveChildId } = useAppStore.getState();
    setChildren(children);
    if (!activeChildId && children[0]) {
      setActiveChildId(children[0].id);
    } else if (activeChildId && !children.some((c) => c.id === activeChildId)) {
      setActiveChildId(children[0]?.id ?? null);
    }
    return children;
  },

  async update(childId: string, form: AddChildForm): Promise<Child> {
    const payload = {
      name: sanitizeName(form.name),
      birth_date: form.birthDate.trim(),
      gender: form.gender,
      birth_weight_kg: parseOptionalNumber(form.birthWeightKg),
      birth_height_cm: parseOptionalNumber(form.birthHeightCm),
      avatar_url: form.avatarUri,
      updated_at: new Date().toISOString(),
    };

    const { data, error } = await supabase
      .from('children')
      .update(payload)
      .eq('id', childId)
      .select()
      .single();

    if (error) throw error;

    const child = data as Child;
    const { children, setChildren } = useAppStore.getState();
    setChildren(children.map((c) => (c.id === childId ? child : c)));
    return child;
  },

  async remove(childId: string): Promise<void> {
    const { error } = await supabase.from('children').delete().eq('id', childId);
    if (error) throw error;

    const { children, activeChildId, setChildren, setActiveChildId } = useAppStore.getState();
    const next = children.filter((c) => c.id !== childId);
    setChildren(next);
    if (activeChildId === childId) {
      setActiveChildId(next[0]?.id ?? null);
    }
  },
};
