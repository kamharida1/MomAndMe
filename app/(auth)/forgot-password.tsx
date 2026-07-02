import { useState } from 'react';
import { KeyboardAvoidingView, ScrollView } from 'react-native';
import { router } from 'expo-router';
import {
  AnimatedScreen,
  AnimatedScreenBody,
  Button,
  BodyText,
  MotionView,
  AppHeader,
  TextField,
  SuccessIllustration,
  AuthErrorBanner,
} from '@/shared/components/ui';
import { getKeyboardAvoidingProps } from '@/core/layout/screen-layout';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { ensureNetwork, mapAuthError } from '@/features/auth/utils/auth-errors';

export default function ForgotPasswordScreen() {
  const { resetPassword } = useAuth();
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<{ title: string; message: string } | null>(null);

  const handleReset = async () => {
    setError(null);
    if (!email.trim()) {
      setError({ title: 'Email required', message: 'Please enter your email address.' });
      return;
    }

    setLoading(true);
    try {
      await ensureNetwork();
      await resetPassword(email.trim());
      setSent(true);
    } catch (err) {
      const mapped = mapAuthError(err);
      setError({ title: mapped.title, message: mapped.message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatedScreen ambient={false}>
      <AppHeader title="Reset password" showBack />
      <KeyboardAvoidingView {...getKeyboardAvoidingProps()} className="flex-1">
        <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
          <AnimatedScreenBody className="pt-6">
            {sent ? (
              <MotionView delay={0} variant="fadeUp">
                <SuccessIllustration
                  emoji="📬"
                  title="Check your inbox"
                  message={`We sent a reset link to ${email.trim()}. Open the email and follow the link to choose a new password.`}
                />
              </MotionView>
            ) : (
              <>
                <MotionView delay={0} variant="fadeDown" className="mb-6">
                  <BodyText muted>
                    Enter your email and we&apos;ll send you a link to reset your password.
                  </BodyText>
                </MotionView>

                {error ? <AuthErrorBanner title={error.title} message={error.message} /> : null}

                <MotionView delay={120} variant="fadeUp">
                  <TextField
                    label="Email"
                    value={email}
                    onChangeText={setEmail}
                    placeholder="you@example.com"
                    keyboardType="email-address"
                    autoCapitalize="none"
                    autoComplete="email"
                  />
                </MotionView>
              </>
            )}

            <Button
              title={sent ? 'Back to Sign In' : 'Send Reset Link'}
              onPress={sent ? () => router.replace('/(auth)/sign-in') : handleReset}
              loading={loading}
              fullWidth
              enterDelay={sent ? 120 : 220}
            />
          </AnimatedScreenBody>
        </ScrollView>
      </KeyboardAvoidingView>
    </AnimatedScreen>
  );
}
