import { View } from 'react-native';
import { router } from 'expo-router';
import {
  AnimatedScreen,
  AnimatedScreenBody,
  AppHeader,
  BodyText,
  Button,
} from '@/shared/components/ui';
import { useAppStore } from '@/core/stores';
import { SegmentedControl } from '@/features/settings/components/settings-extra-components';
import { ThemePreviewCard } from '@/features/settings/components/settings-components';

const THEME_OPTIONS = [
  { value: 'light' as const, label: 'Light' },
  { value: 'dark' as const, label: 'Dark' },
  { value: 'system' as const, label: 'System' },
];

export default function AppearanceSettingsScreen() {
  const { theme, setTheme } = useAppStore();

  return (
    <AnimatedScreen ambient={false}>
      <AppHeader title="Appearance" showBack subtitle="Theme & display" />
      <AnimatedScreenBody className="pt-4 pb-8">
        <BodyText muted className="mb-4">
          Choose how Mama & Me looks. Changes apply instantly.
        </BodyText>
        <SegmentedControl options={THEME_OPTIONS} value={theme} onChange={setTheme} />
        <ThemePreviewCard theme={theme} />
        <View style={{ marginTop: 24 }}>
          <Button title="Done" fullWidth onPress={() => router.back()} />
        </View>
      </AnimatedScreenBody>
    </AnimatedScreen>
  );
}
