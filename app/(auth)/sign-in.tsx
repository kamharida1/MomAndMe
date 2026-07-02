import { useState } from 'react';
import { View, KeyboardAvoidingView, ScrollView } from 'react-native';
import { Link, router } from 'expo-router';
import {
  AnimatedScreen,
  AnimatedScreenBody,
  Button,
  Heading,
  BodyText,
  MotionView,
  STAGGER_MS,
  AppHeader,
  TextField,
  DevBanner,
  AuthErrorBanner,
} from '@/shared/components/ui';
import { getKeyboardAvoidingProps } from '@/core/layout/screen-layout';
import { env } from '@/core/config';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { analyticsApi } from '@/features/coach/api/coach-api';
import { DEMO_AUTH } from '@/features/auth/data/auth-demo';
import { ensureNetwork, mapAuthError } from '@/features/auth/utils/auth-errors';

export default function SignInScreen() {
  const { signIn } = useAuth();
  const [email, setEmail] = useState(__DEV__ ? DEMO_AUTH.email : '');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<{ title: string; message: string; code?: string } | null>(null);

  const handleSignIn = async () => {
    setError(null);
    if (!email || !password) {
      setError({ title: 'Missing fields', message: 'Please enter your email and password.' });
      return;
    }

    setLoading(true);
    try {
      await ensureNetwork();
      const data = await signIn({ email: email.trim(), password });
      analyticsApi.track('user_signed_in');

      if (data.user && !data.user.email_confirmed_at) {
        router.replace({ pathname: '/(auth)/verify-email' as never, params: { email: email.trim() } });
        return;
      }

      router.replace('/');
    } catch (err) {
      const mapped = mapAuthError(err);
      setError({ title: mapped.title, message: mapped.message, code: mapped.code });
    } finally {
      setLoading(false);
    }
  };

  const fields = [
    {
      label: 'Email',
      value: email,
      onChangeText: (value: string) => {
        setEmail(value);
        setError(null);
      },
      placeholder: 'you@example.com',
      keyboardType: 'email-address' as const,
      autoComplete: 'email' as const,
      secure: false,
    },
    {
      label: 'Password',
      value: password,
      onChangeText: (value: string) => {
        setPassword(value);
        setError(null);
      },
      placeholder: 'Your password',
      autoComplete: 'password' as const,
      secure: true,
    },
  ];

  return (
    <AnimatedScreen ambient={false}>
      <AppHeader title="Sign in" subtitle="Welcome back to Mama & Me" />
      <KeyboardAvoidingView {...getKeyboardAvoidingProps()} className="flex-1">
        <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
          <AnimatedScreenBody className="pt-6">
            {__DEV__ && env.appEnv === 'development' ? (
              <MotionView delay={0} variant="fadeDown">
                <DevBanner
                  message={`Demo: ${DEMO_AUTH.email}. ${DEMO_AUTH.hint}`}
                />
              </MotionView>
            ) : null}

            <MotionView delay={0} variant="fadeDown" className="mb-6">
              <Heading size="h2" className="mb-2">
                Sign in to your account
              </Heading>
              <BodyText muted>Enter your email and password to continue.</BodyText>
            </MotionView>

            {error ? (
              <AuthErrorBanner
                title={error.title}
                message={error.message}
                actionLabel={error.code === 'email_not_confirmed' ? 'Verify email' : undefined}
                onAction={
                  error.code === 'email_not_confirmed'
                    ? () =>
                        router.push({
                          pathname: '/(auth)/verify-email' as never,
                          params: { email: email.trim() },
                        })
                    : undefined
                }
              />
            ) : null}

            <View className="gap-4">
              {fields.map((field, index) => (
                <MotionView key={field.label} delay={100 + index * STAGGER_MS} variant="fadeUp">
                  <TextField
                    label={field.label}
                    value={field.value}
                    onChangeText={field.onChangeText}
                    placeholder={field.placeholder}
                    keyboardType={field.keyboardType}
                    autoCapitalize="none"
                    autoComplete={field.autoComplete}
                    secureTextEntry={field.secure}
                  />
                </MotionView>
              ))}
              <MotionView delay={100 + fields.length * STAGGER_MS}>
                <Link href="/(auth)/forgot-password" accessibilityRole="link">
                  <BodyText link style={{ textAlign: 'right' }}>
                    Forgot password?
                  </BodyText>
                </Link>
              </MotionView>
            </View>

            <View className="mt-8 gap-3">
              <Button title="Sign In" onPress={handleSignIn} loading={loading} fullWidth enterDelay={320} />
              <Link href="/(auth)/sign-up" asChild>
                <Button title="Create account" variant="secondary" fullWidth enterDelay={390} />
              </Link>
            </View>
          </AnimatedScreenBody>
        </ScrollView>
      </KeyboardAvoidingView>
    </AnimatedScreen>
  );
}
