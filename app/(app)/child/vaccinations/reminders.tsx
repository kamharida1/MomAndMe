import { useState } from 'react';
import { Alert, ScrollView, View } from 'react-native';
import {
  AnimatedScreen,
  AnimatedScreenBody,
  AppHeader,
  BodyText,
  Button,
} from '@/shared/components/ui';
import { ToggleRow } from '@/shared/components/ui/onboarding';
import { SelectChips } from '@/shared/components/ui/form';
import { useVaccineStore } from '@/features/vaccinations/stores/vaccine-store';

const LEAD_OPTIONS = [
  { value: '3', label: '3 days' },
  { value: '7', label: '1 week' },
  { value: '14', label: '2 weeks' },
];

export default function VaccineRemindersScreen() {
  const { remindersEnabled, leadDays, pushEnabled, emailEnabled, setReminders } = useVaccineStore();
  const [enabled, setEnabled] = useState(remindersEnabled);
  const [lead, setLead] = useState(String(leadDays));
  const [push, setPush] = useState(pushEnabled);
  const [email, setEmail] = useState(emailEnabled);
  const [saving, setSaving] = useState(false);

  const save = () => {
    if (enabled && push) {
      Alert.alert(
        'Notifications',
        'Make sure notifications are enabled in your device settings.',
        [{ text: 'OK', onPress: () => persist() }]
      );
      return;
    }
    persist();
  };

  const persist = () => {
    setSaving(true);
    setReminders(enabled, Number(lead), push, email);
    setSaving(false);
    Alert.alert('Saved', 'Reminder preferences updated.');
  };

  return (
    <AnimatedScreen ambient={false}>
      <AppHeader title="Vaccine reminders" showBack />
      <ScrollView>
        <AnimatedScreenBody className="pt-4 pb-8">
          <BodyText muted className="mb-6">
            Get notified before vaccines are due.
          </BodyText>

          <ToggleRow
            label="Enable reminders"
            description="Notify before vaccines are due"
            value={enabled}
            onValueChange={setEnabled}
          />

          {enabled ? (
            <View className="mt-6 gap-4">
              <SelectChips
                label="Remind me before"
                options={LEAD_OPTIONS}
                value={lead}
                onChange={setLead}
              />
              <ToggleRow
                label="Push notifications"
                description="Send push alerts to this device"
                value={push}
                onValueChange={setPush}
              />
              <ToggleRow
                label="Email reminders"
                description="Send email before due dates"
                value={email}
                onValueChange={setEmail}
              />
            </View>
          ) : null}

          <View className="mt-8">
            <Button title="Save preferences" onPress={save} loading={saving} fullWidth />
          </View>
        </AnimatedScreenBody>
      </ScrollView>
    </AnimatedScreen>
  );
}
