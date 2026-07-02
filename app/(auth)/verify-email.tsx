import { useEffect, useState } from 'react';
import { View, KeyboardAvoidingView, ScrollView } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import {
  AnimatedScreen,
  AnimatedScreenBody,
  Button,
  Heading,
  BodyText,
  MotionView,
  AppHeader,
  SuccessIllustration,
  CountdownTimer,
  AuthErrorBanner,
} from '@/shared/components/ui';
import { getKeyboardAvoidingProps } from '@/core/layout/screen-layout';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { RESEND_COOLDOWN_SECONDS } from '@/features/auth/data/auth-demo';
import { openMailApp } from '@/features/auth/utils/auth-linking';
import { ensureNetwork, mapAuthError } from '@/features/auth/utils/auth-errors';

export default function VerifyEmailScreen() {
  const { email: emailParam } = useLocalSearchParams<{ email?: string }>();
  const email = typeof emailParam === 'string' ? emailParam : '';
  const { resendVerificationEmail, refreshSession } = useAuth();
  const [resendCooldown, setResendCooldown] = useState(0);
  const [resending, setResending] = useState(false);
  const [checking, setChecking] = useState(false);
  const [verified, setVerified] = useState(false);
  const [error, setError] = useState<{ title: string; message: string } | null>(null);

  const canResend = resendCooldown <= 0;

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = setTimeout(() => setResendCooldown((s) => s - 1), 1000);
    return () => clearTimeout(timer);
  }, [resendCooldown]);

  const handleResend = async () => {
    if (!email || !canResend) return;
    setError(null);
    setResending(true);
    try {
      await ensureNetwork();
      await resendVerificationEmail(email);
      setResendCooldown(RESEND_COOLDOWN_SECONDS);
    } catch (err) {
      setError(mapAuthError(err));
    } finally {
      setResending(false);
    }
  };

  useEffect(() => {
    if (!verified) return;
    const timer = setTimeout(() => router.replace('/'), 1200);
    return () => clearTimeout(timer);
  }, [verified]);

  const handleRefresh = async () => {
    setError(null);
    setChecking(true);
    try {
      await ensureNetwork();
      const session = await refreshSession();
      if (session?.user?.email_confirmed_at) {
        setVerified(true);
        return;
      }
      setError({
        title: 'Not verified yet',
        message: 'We still cannot confirm your email. Check your inbox and try again.',
      });
    } catch (err) {
      setError(mapAuthError(err));
    } finally {
      setChecking(false);
    }
  };

  return (
    <AnimatedScreen ambient={false}>
      <AppHeader title="Verify email" showBack />
      <KeyboardAvoidingView {...getKeyboardAvoidingProps()} className="flex-1">
        <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
          <AnimatedScreenBody className="pt-6">
            {verified ? (
              <SuccessIllustration
                emoji="✅"
                title="Email verified"
                message="Taking you to the app…"
              />
            ) : (
              <>
                <MotionView delay={0} variant="fadeUp">
                  <SuccessIllustration
                    emoji="✉️"
                    title="Check your inbox"
                    message={
                      email
                        ? `We sent a verification link to ${email}. Tap the link, then return here and press “I've verified”.`
                        : 'We sent a verification link to your email. Tap the link, then return here.'
                    }
                  />
                </MotionView>

                {error ? <AuthErrorBanner title={error.title} message={error.message} /> : null}

                <View className="gap-3 mt-4">
                  <Button title="Open mail app" variant="secondary" fullWidth onPress={() => void openMailApp()} />
                  <Button
                    title="I've verified"
                    onPress={handleRefresh}
                    loading={checking}
                    fullWidth
                  />
                  <Button
                    title="Resend email"
                    variant="ghost"
                    onPress={handleResend}
                    loading={resending}
                    disabled={!canResend || !email}
                    fullWidth
                  />
                  {resendCooldown > 0 ? (
                    <CountdownTimer seconds={resendCooldown} />
                  ) : null}
                </View>

                <MotionView delay={200} variant="fadeUp" className="mt-8">
                  <Heading size="h3" className="mb-2">
                    Didn&apos;t get it?
                  </Heading>
                  <BodyText muted>
                    Check spam, wait a minute, or resend. Links expire after 24 hours.
                  </BodyText>
                </MotionView>
              </>
            )}
          </AnimatedScreenBody>
        </ScrollView>
      </KeyboardAvoidingView>
    </AnimatedScreen>
  );
}
