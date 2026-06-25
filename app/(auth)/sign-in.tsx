import { useState } from 'react';
import { View, TextInput, Alert, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { Link, router } from 'expo-router';
import { ScreenContainer, Button, Heading, BodyText } from '@/shared/components/ui';
import { useTheme } from '@/core/hooks/useTheme';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { analyticsApi } from '@/features/coach/api/coach-api';

export default function SignInScreen() {
  const { colors } = useTheme();
  const { signIn } = useAuth();
  const [email, setEmail] = useState('');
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
      router.replace('/(app)/(tabs)');
    } catch (error) {
      Alert.alert('Sign in failed', (error as Error).message);
    } finally {
      setLoading(false);
    }
  };

  const inputStyle = {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    color: colors.text,
  };

  return (
    <ScreenContainer>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} className="flex-1">
        <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
          <View className="pt-12 pb-8">
            <Heading className="mb-2">Welcome back</Heading>
            <BodyText muted>Sign in to continue your journey</BodyText>
          </View>

          <View className="gap-4">
            <View>
              <BodyText className="mb-2 font-medium">Email</BodyText>
              <TextInput
                value={email}
                onChangeText={setEmail}
                placeholder="you@example.com"
                placeholderTextColor={colors.textMuted}
                keyboardType="email-address"
                autoCapitalize="none"
                autoComplete="email"
                accessibilityLabel="Email address"
                className="rounded-xl px-4 py-3.5 border text-base"
                style={inputStyle}
              />
            </View>
            <View>
              <BodyText className="mb-2 font-medium">Password</BodyText>
              <TextInput
                value={password}
                onChangeText={setPassword}
                placeholder="Your password"
                placeholderTextColor={colors.textMuted}
                secureTextEntry
                autoComplete="password"
                accessibilityLabel="Password"
                className="rounded-xl px-4 py-3.5 border text-base"
                style={inputStyle}
              />
            </View>
            <Link href="/(auth)/forgot-password" accessibilityRole="link">
              <BodyText className="text-right" style={{ color: colors.brand }}>
                Forgot password?
              </BodyText>
            </Link>
          </View>

          <View className="mt-8 gap-3">
            <Button title="Sign In" onPress={handleSignIn} loading={loading} fullWidth />
            <Link href="/(auth)/sign-up" asChild>
              <Button title="Create account" variant="ghost" fullWidth />
            </Link>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </ScreenContainer>
  );
}
