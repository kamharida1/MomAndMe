import { useEffect, useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, ScrollView, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import {
  AnimatedScreen,
  AnimatedScreenBody,
  AppHeader,
  BodyText,
  Button,
  EmptyState,
  ErrorState,
} from '@/shared/components/ui';
import { DateField, NumericInput } from '@/shared/components/ui/form';
import { TextField } from '@/shared/components/ui';
import { useActiveChild } from '@/features/child/hooks/useActiveChild';
import { useGrowthStore } from '@/features/growth/stores/growth-store';
import { format } from 'date-fns';
import {
  INPUT_LIMITS,
  parseBoundedNumber,
  sanitizeText,
  validateIsoDateField,
} from '@/shared/utils/input-safety';

export default function AddMeasurementScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const activeChild = useActiveChild();
  const { add, update, remove, getById, forChild } = useGrowthStore();
  const existing = id ? getById(id) : null;
  const isEdit = !!existing;

  const [date, setDate] = useState(existing?.date ?? format(new Date(), 'yyyy-MM-dd'));
  const [weightKg, setWeightKg] = useState(existing?.weightKg?.toString() ?? '');
  const [heightCm, setHeightCm] = useState(existing?.heightCm?.toString() ?? '');
  const [headCm, setHeadCm] = useState(existing?.headCm?.toString() ?? '');
  const [notes, setNotes] = useState(existing?.notes ?? '');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (existing) {
      setDate(existing.date);
      setWeightKg(existing.weightKg?.toString() ?? '');
      setHeightCm(existing.heightCm?.toString() ?? '');
      setHeadCm(existing.headCm?.toString() ?? '');
      setNotes(existing.notes ?? '');
    }
  }, [existing]);

  if (id && !existing) {
    return (
      <AnimatedScreen ambient={false}>
        <AppHeader title="Measurement" showBack />
        <ErrorState title="Not found" message="This measurement could not be loaded." />
      </AnimatedScreen>
    );
  }

  if (!activeChild && !isEdit) {
    return (
      <AnimatedScreen ambient={false}>
        <AppHeader title="Add measurement" showBack />
        <EmptyState
          emoji="📈"
          title="No child profile"
          message="Add a child before logging growth measurements."
          actionLabel="Add child"
          onAction={() => router.push('/(onboarding)/add-child')}
        />
      </AnimatedScreen>
    );
  }

  const save = () => {
    if (saving) return;
    if (!activeChild) {
      Alert.alert('No child selected', 'Add or select a child profile first.');
      return;
    }

    const dateError = validateIsoDateField(date, { allowFuture: false, required: true });
    if (dateError) {
      Alert.alert('Invalid date', dateError);
      return;
    }

    const wResult = parseBoundedNumber(weightKg, { min: 0.5, max: 50 });
    const hResult = parseBoundedNumber(heightCm, { min: 30, max: 200 });
    const headResult = parseBoundedNumber(headCm, { min: 20, max: 60 });

    if (
      wResult.status === 'invalid' ||
      hResult.status === 'invalid' ||
      headResult.status === 'invalid'
    ) {
      Alert.alert('Invalid measurement', 'Enter valid numbers within the allowed ranges.');
      return;
    }

    const w = wResult.status === 'valid' ? wResult.value : undefined;
    const h = hResult.status === 'valid' ? hResult.value : undefined;
    const head = headResult.status === 'valid' ? headResult.value : undefined;

    if (w === undefined && h === undefined && head === undefined) {
      Alert.alert('Measurement required', 'Enter at least one measurement.');
      return;
    }

    const duplicate = forChild(activeChild.id).some(
      (m) => m.date === date.trim() && m.id !== existing?.id
    );
    if (duplicate) {
      Alert.alert('Duplicate date', 'A measurement already exists for this date.');
      return;
    }

    setSaving(true);
    if (isEdit && existing) {
      update(existing.id, {
        date: date.trim(),
        weightKg: w,
        heightCm: h,
        headCm: head,
        notes: sanitizeText(notes, INPUT_LIMITS.NOTES_MAX) || undefined,
      });
    } else {
      add({
        childId: activeChild.id,
        date: date.trim(),
        weightKg: w,
        heightCm: h,
        headCm: head,
        notes: sanitizeText(notes, INPUT_LIMITS.NOTES_MAX) || undefined,
      });
    }
    setSaving(false);
    router.back();
  };

  const handleDelete = () => {
    if (!existing) return;
    Alert.alert('Delete measurement', 'This cannot be undone.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => {
          remove(existing.id);
          router.back();
        },
      },
    ]);
  };

  return (
    <AnimatedScreen ambient={false}>
      <AppHeader title={isEdit ? 'Edit measurement' : 'Add measurement'} showBack />
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} className="flex-1">
        <ScrollView keyboardShouldPersistTaps="handled">
          <AnimatedScreenBody className="pt-4 pb-8 gap-4">
            <BodyText muted>Enter at least one metric for {activeChild?.name ?? 'your child'}.</BodyText>
            <DateField label="Date" value={date} onChangeText={setDate} />
            <NumericInput label="Weight" unit="kg" value={weightKg} onChangeText={setWeightKg} />
            <NumericInput label="Height" unit="cm" value={heightCm} onChangeText={setHeightCm} />
            <NumericInput label="Head circumference" unit="cm" value={headCm} onChangeText={setHeadCm} />
            <TextField label="Notes" value={notes} onChangeText={setNotes} placeholder="Optional" />
            <View className="mt-4 gap-3">
              <Button title={isEdit ? 'Save changes' : 'Save'} onPress={save} loading={saving} fullWidth />
              {isEdit ? (
                <Button title="Delete measurement" variant="ghost" fullWidth onPress={handleDelete} />
              ) : null}
              <Button title="Cancel" variant="ghost" fullWidth onPress={() => router.back()} />
            </View>
          </AnimatedScreenBody>
        </ScrollView>
      </KeyboardAvoidingView>
    </AnimatedScreen>
  );
}
