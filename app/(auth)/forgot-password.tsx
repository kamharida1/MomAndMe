import { useState } from 'react';
import { TextInput, Alert } from 'react-native';
import { router } from 'expo-router';
import {
  AnimatedScreen,
  AnimatedScreenBody,
  Button,
  Heading,
  BodyText,
  MotionView,
} from '@/shared/components/ui';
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
    <AnimatedScreen>
      <AnimatedScreenBody className="pt-12">
        <MotionView delay={0} variant="fadeDown">
          <Heading className="mb-2">Reset password</Heading>
          <BodyText muted className="mb-8">
            {sent
              ? 'Check your email for a reset link.'
              : "Enter your email and we'll send you a reset link."}
          </BodyText>
        </MotionView>

        {!sent && (
          <MotionView delay={120}>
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
          </MotionView>
        )}

        <Button
          title={sent ? 'Back to Sign In' : 'Send Reset Link'}
          onPress={sent ? () => router.back() : handleReset}
          loading={loading}
          fullWidth
          enterDelay={sent ? 120 : 220}
        />
      </AnimatedScreenBody>
    </AnimatedScreen>
  );
}
