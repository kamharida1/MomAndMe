import { useMemo, useState } from 'react';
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
  PasswordStrengthMeter,
  Checkbox,
  AuthErrorBanner,
} from '@/shared/components/ui';
import { getKeyboardAvoidingProps } from '@/core/layout/screen-layout';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { analyticsApi } from '@/features/coach/api/coach-api';
import { ensureNetwork, mapAuthError } from '@/features/auth/utils/auth-errors';
import {
  getPasswordStrength,
  isPasswordStrongEnough,
} from '@/features/auth/validation/password-strength';

export default function SignUpScreen() {
  const { signUp } = useAuth();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [termsError, setTermsError] = useState<string | undefined>();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<{ title: string; message: string } | null>(null);

  const strength = useMemo(() => getPasswordStrength(password), [password]);

  const handleSignUp = async () => {
    setError(null);
    setTermsError(undefined);

    if (!fullName.trim() || !email.trim() || !password) {
      setError({ title: 'Missing fields', message: 'Please fill in all fields.' });
      return;
    }

    if (!isPasswordStrongEnough(password)) {
      setError({
        title: 'Weak password',
        message: 'Use at least 8 characters with a mix of letters and numbers.',
      });
      return;
    }

    if (!acceptedTerms) {
      setTermsError('You must accept the terms to create an account.');
      return;
    }

    setLoading(true);
    try {
      await ensureNetwork();
      const data = await signUp({
        email: email.trim(),
        password,
        fullName: fullName.trim(),
      });
      analyticsApi.track('user_signed_up');

      if (!data.session) {
        router.replace({
          pathname: '/(auth)/verify-email' as never,
          params: { email: email.trim() },
        });
        return;
      }

      router.replace('/(onboarding)');
    } catch (err) {
      const mapped = mapAuthError(err);
      setError({ title: mapped.title, message: mapped.message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatedScreen ambient={false}>
      <AppHeader title="Create account" subtitle="Join Mama & Me" />
      <KeyboardAvoidingView {...getKeyboardAvoidingProps()} className="flex-1">
        <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
          <AnimatedScreenBody className="pt-6">
            <MotionView delay={0} variant="fadeDown" className="mb-6">
              <Heading size="h2" className="mb-2">
                Create your account
              </Heading>
              <BodyText muted>Start your motherhood journey with us.</BodyText>
            </MotionView>

            {error ? <AuthErrorBanner title={error.title} message={error.message} /> : null}

            <View className="gap-4">
              <MotionView delay={100} variant="fadeUp">
                <TextField
                  label="Full name"
                  value={fullName}
                  onChangeText={setFullName}
                  placeholder="Jane Doe"
                  autoCapitalize="words"
                  autoComplete="name"
                />
              </MotionView>
              <MotionView delay={100 + STAGGER_MS} variant="fadeUp">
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
              <MotionView delay={100 + STAGGER_MS * 2} variant="fadeUp">
                <TextField
                  label="Password"
                  value={password}
                  onChangeText={setPassword}
                  placeholder="Min. 8 characters"
                  autoCapitalize="none"
                  autoComplete="password-new"
                  secureTextEntry
                />
                <PasswordStrengthMeter password={password} strength={strength} />
              </MotionView>
              <MotionView delay={100 + STAGGER_MS * 3} variant="fadeUp">
                <Checkbox
                  label="I agree to the Terms of Service and Privacy Policy."
                  checked={acceptedTerms}
                  onToggle={() => {
                    setAcceptedTerms((v) => !v);
                    setTermsError(undefined);
                  }}
                  error={termsError}
                />
              </MotionView>
            </View>

            <View className="mt-8 gap-3">
              <Button title="Create Account" onPress={handleSignUp} loading={loading} fullWidth enterDelay={360} />
              <Link href="/(auth)/sign-in" asChild>
                <Button title="Already have an account?" variant="ghost" fullWidth enterDelay={430} />
              </Link>
            </View>
          </AnimatedScreenBody>
        </ScrollView>
      </KeyboardAvoidingView>
    </AnimatedScreen>
  );
}
