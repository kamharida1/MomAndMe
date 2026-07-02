import { useEffect, useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, ScrollView, View } from 'react-native';
import { router } from 'expo-router';
import NetInfo from '@react-native-community/netinfo';
import {
  AnimatedScreen,
  AnimatedScreenBody,
  AppHeader,
  BodyText,
  Button,
  TextField,
} from '@/shared/components/ui';
import { useHealthStore } from '@/features/health/stores/health-store';
import { healthApi } from '@/features/health/api/health-api';
import { MetricSlider } from '@/features/health/components/health-components';
import { useOfflineStore } from '@/core/stores';
import { OfflineBanner } from '@/features/dashboard/components/dashboard-components';
import {
  clampInt,
  INPUT_LIMITS,
  parseBoundedNumber,
  sanitizeText,
} from '@/shared/utils/input-safety';

export default function HealthCheckInScreen() {
  const { getToday, saveToday } = useHealthStore();
  const enqueue = useOfflineStore((s) => s.enqueue);
  const todayCheckIn = getToday();

  const [mood, setMood] = useState(todayCheckIn?.mood ?? 3);
  const [sleep, setSleep] = useState(todayCheckIn?.sleep ?? 3);
  const [energy, setEnergy] = useState(todayCheckIn?.energy ?? 3);
  const [pain, setPain] = useState(todayCheckIn?.pain ?? 2);
  const [weightKg, setWeightKg] = useState(todayCheckIn?.weightKg?.toString() ?? '');
  const [notes, setNotes] = useState(todayCheckIn?.notes ?? '');
  const [saving, setSaving] = useState(false);
  const [isOffline, setIsOffline] = useState(false);

  useEffect(() => {
    const sub = NetInfo.addEventListener((state) => {
      setIsOffline(!(state.isConnected === true && state.isInternetReachable !== false));
    });
    return () => sub();
  }, []);

  const payload = {
    mood: clampInt(mood, 1, 5),
    sleep: clampInt(sleep, 1, 5),
    energy: clampInt(energy, 1, 5),
    pain: clampInt(pain, 1, 5),
    weightKg: (() => {
      const parsed = parseBoundedNumber(weightKg, { min: 30, max: 200 });
      return parsed.status === 'valid' ? parsed.value : undefined;
    })(),
    notes: sanitizeText(notes, INPUT_LIMITS.NOTES_MAX) || undefined,
  };

  const handleSave = async () => {
    if (saving) return;

    const weightParsed = parseBoundedNumber(weightKg, { min: 30, max: 200 });
    if (weightParsed.status === 'invalid') {
      Alert.alert('Invalid weight', 'Enter a valid weight between 30 and 200 kg, or leave blank.');
      return;
    }

    setSaving(true);
    try {
      saveToday(payload);
      const net = await NetInfo.fetch();
      const online = net.isConnected === true && net.isInternetReachable !== false;
      if (!online) {
        enqueue({
          type: 'health_check_in',
          payload: payload as Record<string, unknown>,
        });
        Alert.alert('Saved offline', 'Your check-in is saved locally and will sync when you are back online.');
      } else {
        try {
          await healthApi.syncTodayCheckIn(payload);
          Alert.alert('Saved', "Today's check-in has been recorded.");
        } catch {
          enqueue({
            type: 'health_check_in',
            payload: payload as Record<string, unknown>,
          });
          Alert.alert('Saved locally', 'Could not sync to the cloud yet. We will retry when possible.');
        }
      }
      router.back();
    } catch {
      Alert.alert('Save failed', 'Please try again.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <AnimatedScreen ambient={false}>
      <AppHeader title="Health check-in" showBack subtitle="How are you feeling today?" />
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} className="flex-1">
        <ScrollView keyboardShouldPersistTaps="handled">
          <AnimatedScreenBody className="pt-4 pb-8">
            {isOffline ? (
              <OfflineBanner message="Offline — check-in will be queued for sync." />
            ) : null}

            <MetricSlider label="Mood" emoji="😊" value={mood} onChange={setMood} />
            <MetricSlider label="Sleep" emoji="😴" value={sleep} onChange={setSleep} />
            <MetricSlider label="Energy" emoji="⚡" value={energy} onChange={setEnergy} />
            <MetricSlider label="Pain level" emoji="💢" value={pain} onChange={setPain} />

            <TextField
              label="Weight (optional)"
              value={weightKg}
              onChangeText={setWeightKg}
              placeholder="kg"
              keyboardType="decimal-pad"
            />
            <TextField
              label="Notes (optional)"
              value={notes}
              onChangeText={setNotes}
              placeholder="Anything on your mind today?"
              multiline
            />

            <View className="mt-4 gap-3">
              <Button title="Save check-in" onPress={handleSave} loading={saving} fullWidth />
              <Button title="View history" variant="outline" fullWidth onPress={() => router.push('/(app)/health/history' as never)} />
            </View>
          </AnimatedScreenBody>
        </ScrollView>
      </KeyboardAvoidingView>
    </AnimatedScreen>
  );
}
