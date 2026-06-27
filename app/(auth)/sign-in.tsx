import { useState } from 'react';
import { View, Alert, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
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
} from '@/shared/components/ui';
import { env } from '@/core/config';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { analyticsApi } from '@/features/coach/api/coach-api';

export default function SignInScreen() {
  const { signIn } = useAuth();
  const [email, setEmail] = useState(env.superAdminEmail);
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSignIn = async () => {
    if (!email || !password) {
      Alert.alert('Missing fields', 'Please enter your email and password.');
      return;
    }
    setLoading(true);
    try {
      await signIn({ email, password });
      analyticsApi.track('user_signed_in');
      router.replace('/');
    } catch (error) {
      Alert.alert('Sign in failed', (error as Error).message);
    } finally {
      setLoading(false);
    }
  };

  const fields = [
    {
      label: 'Email',
      value: email,
      onChangeText: setEmail,
      placeholder: 'you@example.com',
      keyboardType: 'email-address' as const,
      autoComplete: 'email' as const,
      secure: false,
    },
    {
      label: 'Password',
      value: password,
      onChangeText: setPassword,
      placeholder: 'Your password',
      autoComplete: 'password' as const,
      secure: true,
    },
  ];

  return (
    <AnimatedScreen ambient={false}>
      <AppHeader title="Sign in" subtitle="Welcome back to Mama & Me" />
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        className="flex-1"
      >
        <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
          <AnimatedScreenBody className="pt-6">
            <MotionView delay={0} variant="fadeDown" className="mb-6">
              <Heading size="h2" className="mb-2">
                Sign in to your account
              </Heading>
              <BodyText muted>Enter your email and password to continue.</BodyText>
            </MotionView>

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
