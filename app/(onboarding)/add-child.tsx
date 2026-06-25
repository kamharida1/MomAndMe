import { useState } from 'react';
import { View, TextInput, Alert } from 'react-native';
import { router } from 'expo-router';
import { ScreenContainer, Button, Heading, BodyText } from '@/shared/components/ui';
import { useTheme } from '@/core/hooks/useTheme';

export default function AddChildScreen() {
  const { colors } = useTheme();
  const [name, setName] = useState('');
  const [birthDate, setBirthDate] = useState('');

  const handleContinue = () => {
    if (!name.trim()) {
      Alert.alert('Name required', "Please enter your baby's name.");
      return;
    }
    router.push({ pathname: '/(onboarding)/preferences', params: { childName: name, birthDate } });
  };

  const inputStyle = { backgroundColor: colors.surface, borderColor: colors.border, color: colors.text };

  return (
    <ScreenContainer>
      <View className="pt-12">
        <Heading className="mb-2">Tell us about your little one</Heading>
        <BodyText muted className="mb-8">We'll personalize guidance to their age and stage</BodyText>

        <View className="gap-4 mb-8">
          <View>
            <BodyText className="mb-2 font-medium">Baby's name</BodyText>
            <TextInput
              value={name}
              onChangeText={setName}
              placeholder="e.g. Aria"
              placeholderTextColor={colors.textMuted}
              accessibilityLabel="Baby name"
              className="rounded-xl px-4 py-3.5 border text-base"
              style={inputStyle}
            />
          </View>
          <View>
            <BodyText className="mb-2 font-medium">Birth date (YYYY-MM-DD)</BodyText>
            <TextInput
              value={birthDate}
              onChangeText={setBirthDate}
              placeholder="2026-01-15"
              placeholderTextColor={colors.textMuted}
              accessibilityLabel="Birth date"
              className="rounded-xl px-4 py-3.5 border text-base"
              style={inputStyle}
            />
          </View>
        </View>

        <Button title="Continue" onPress={handleContinue} fullWidth />
        <Button title="Skip for now" variant="ghost" fullWidth className="mt-2" onPress={() => router.push('/(onboarding)/preferences')} />
      </View>
    </ScreenContainer>
  );
}
