import { useState } from 'react';
import { View, Alert } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { ScreenContainer, Button, Heading, BodyText, Card } from '@/shared/components/ui';
import { useTheme } from '@/core/hooks/useTheme';
import { useAuthStore } from '@/core/stores';
import { authApi } from '@/features/auth/api/auth-api';
import { supabase } from '@/core/lib/supabase';

const GOALS = [
  'Postpartum recovery',
  'Baby development tracking',
  'Nutrition guidance',
  'Exercise & fitness',
  'Mental wellbeing',
  'Community support',
];

export default function PreferencesScreen() {
  const { colors } = useTheme();
  const { user } = useAuthStore();
  const { childName, birthDate } = useLocalSearchParams<{ childName?: string; birthDate?: string }>();
  const [selected, setSelected] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);

  const toggle = (goal: string) => {
    setSelected((prev) =>
      prev.includes(goal) ? prev.filter((g) => g !== goal) : [...prev, goal]
    );
  };

  const handleFinish = async () => {
    if (!user) return;
    setLoading(true);
    try {
      if (childName) {
        await supabase.from('children').insert({
          user_id: user.id,
          name: childName,
          birth_date: birthDate || new Date().toISOString().split('T')[0],
        });
      }
      await authApi.updateProfile(user.id, { onboarding_completed: true });
      router.replace('/(app)/(tabs)');
    } catch (error) {
      Alert.alert('Error', (error as Error).message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScreenContainer>
      <View className="pt-12">
        <Heading className="mb-2">What matters most?</Heading>
        <BodyText muted className="mb-6">Select your priorities — we'll tailor your daily feed</BodyText>

        <View className="gap-3 mb-8">
          {GOALS.map((goal) => (
            <Card key={goal} onPress={() => toggle(goal)}>
              <BodyText
                className="font-medium"
                style={{ color: selected.includes(goal) ? colors.brand : colors.text }}
              >
                {selected.includes(goal) ? '✓ ' : ''}{goal}
              </BodyText>
            </Card>
          ))}
        </View>

        <Button title="Start My Journey" onPress={handleFinish} loading={loading} fullWidth />
      </View>
    </ScreenContainer>
  );
}
