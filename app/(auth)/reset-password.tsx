import { useEffect, useMemo, useState } from 'react';
import { View, KeyboardAvoidingView, ScrollView } from 'react-native';
import { router } from 'expo-router';
import {
  AnimatedScreen,
  AnimatedScreenBody,
  Button,
  BodyText,
  MotionView,
  AppHeader,
  TextField,
  PasswordStrengthMeter,
  SuccessIllustration,
  AuthErrorBanner,
} from '@/shared/components/ui';
import { getKeyboardAvoidingProps } from '@/core/layout/screen-layout';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { ensureNetwork, mapAuthError } from '@/features/auth/utils/auth-errors';
import {
  getPasswordStrength,
  isPasswordStrongEnough,
  passwordsMatch,
} from '@/features/auth/validation/password-strength';

export default function ResetPasswordScreen() {
  const { updatePassword, session, isLoading } = useAuth();
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<{ title: string; message: string } | null>(null);

  const strength = useMemo(() => getPasswordStrength(password), [password]);
  const confirmMismatch = confirmPassword.length > 0 && !passwordsMatch(password, confirmPassword);
  const invalidToken = !isLoading && !session && !success;

  useEffect(() => {
    if (!success) return;
    const timer = setTimeout(() => router.replace('/(auth)/sign-in'), 1500);
    return () => clearTimeout(timer);
  }, [success]);

  if (isLoading) {
    return (
      <AnimatedScreen ambient={false}>
        <AppHeader title="Reset password" showBack />
        <AnimatedScreenBody className="pt-6">
          <BodyText muted>Loading…</BodyText>
        </AnimatedScreenBody>
      </AnimatedScreen>
    );
  }

  const handleUpdate = async () => {
    setError(null);

    if (!isPasswordStrongEnough(password)) {
      setError({
        title: 'Weak password',
        message: 'Use at least 8 characters with a mix of letters and numbers.',
      });
      return;
    }

    if (!passwordsMatch(password, confirmPassword)) {
      setError({ title: 'Passwords do not match', message: 'Make sure both fields match.' });
      return;
    }

    setLoading(true);
    try {
      await ensureNetwork();
      await updatePassword(password);
      setSuccess(true);
    } catch (err) {
      setError(mapAuthError(err));
    } finally {
      setLoading(false);
    }
  };

  if (invalidToken) {
    return (
      <AnimatedScreen ambient={false}>
        <AppHeader title="Reset password" showBack />
        <AnimatedScreenBody className="pt-6">
          <AuthErrorBanner
            title="Invalid or expired link"
            message="Open the reset link from your email again, or request a new one."
          />
          <Button
            title="Request new link"
            fullWidth
            onPress={() => router.replace('/(auth)/forgot-password')}
          />
        </AnimatedScreenBody>
      </AnimatedScreen>
    );
  }

  return (
    <AnimatedScreen ambient={false}>
      <AppHeader title="New password" showBack />
      <KeyboardAvoidingView {...getKeyboardAvoidingProps()} className="flex-1">
        <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
          <AnimatedScreenBody className="pt-6">
            {success ? (
              <SuccessIllustration
                emoji="🔐"
                title="Password updated"
                message="You can sign in with your new password."
              />
            ) : (
              <>
                <MotionView delay={0} variant="fadeDown" className="mb-6">
                  <BodyText muted>Choose a strong password for your account.</BodyText>
                </MotionView>

                {error ? <AuthErrorBanner title={error.title} message={error.message} /> : null}

                <View className="gap-4">
                  <MotionView delay={100} variant="fadeUp">
                    <TextField
                      label="New password"
                      value={password}
                      onChangeText={setPassword}
                      placeholder="Min. 8 characters"
                      autoCapitalize="none"
                      autoComplete="password-new"
                      secureTextEntry
                    />
                    <PasswordStrengthMeter password={password} strength={strength} />
                  </MotionView>
                  <MotionView delay={180} variant="fadeUp">
                    <TextField
                      label="Confirm password"
                      value={confirmPassword}
                      onChangeText={setConfirmPassword}
                      placeholder="Re-enter password"
                      autoCapitalize="none"
                      autoComplete="password-new"
                      secureTextEntry
                      error={confirmMismatch ? 'Passwords do not match' : undefined}
                    />
                  </MotionView>
                </View>

                <View className="mt-8">
                  <Button title="Update password" onPress={handleUpdate} loading={loading} fullWidth />
                </View>
              </>
            )}
          </AnimatedScreenBody>
        </ScrollView>
      </KeyboardAvoidingView>
    </AnimatedScreen>
  );
}
