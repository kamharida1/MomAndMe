import { useState } from 'react';
import { View, TextInput, Alert } from 'react-native';
import { router } from 'expo-router';
import { ScreenContainer, Button, Heading, BodyText } from '@/shared/components/ui';
import { useTheme } from '@/core/hooks/useTheme';
import { useAuth } from '@/features/auth/hooks/useAuth';

export default function ForgotPasswordScreen() {
  const { colors } = useTheme();
  const { resetPassword } = useAuth();
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const handleReset = async () => {
    if (!email) {
      Alert.alert('Email required', 'Please enter your email address.');
      return;
    }
    setLoading(true);
    try {
      await resetPassword(email);
      setSent(true);
    } catch (error) {
      Alert.alert('Error', (error as Error).message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScreenContainer>
      <View className="pt-12">
        <Heading className="mb-2">Reset password</Heading>
        <BodyText muted className="mb-8">
          {sent
            ? 'Check your email for a reset link.'
            : "Enter your email and we'll send you a reset link."}
        </BodyText>

        {!sent && (
          <TextInput
            value={email}
            onChangeText={setEmail}
            placeholder="you@example.com"
            placeholderTextColor={colors.textMuted}
            keyboardType="email-address"
            autoCapitalize="none"
            accessibilityLabel="Email address"
            className="rounded-xl px-4 py-3.5 border text-base mb-6"
            style={{ backgroundColor: colors.surface, borderColor: colors.border, color: colors.text }}
          />
        )}

        <Button
          title={sent ? 'Back to Sign In' : 'Send Reset Link'}
          onPress={sent ? () => router.back() : handleReset}
          loading={loading}
          fullWidth
        />
      </View>
    </ScreenContainer>
  );
}
