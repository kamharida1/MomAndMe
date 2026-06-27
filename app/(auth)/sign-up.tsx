import { useState } from 'react';
import { View, TextInput, Alert, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { Link, router } from 'expo-router';
import {
  AnimatedScreen,
  AnimatedScreenBody,
  Button,
  Heading,
  BodyText,
  MotionView,
  Stagger,
  STAGGER_MS,
} from '@/shared/components/ui';
import { useTheme } from '@/core/hooks/useTheme';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { analyticsApi } from '@/features/coach/api/coach-api';

export default function SignUpScreen() {
  const { colors } = useTheme();
  const { signUp } = useAuth();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSignUp = async () => {
    if (!fullName || !email || !password) {
      Alert.alert('Missing fields', 'Please fill in all fields.');
      return;
    }
    if (password.length < 8) {
      Alert.alert('Weak password', 'Password must be at least 8 characters.');
      return;
    }
    setLoading(true);
    try {
      await signUp({ email, password, fullName });
      analyticsApi.track('user_signed_up');
      router.replace('/(onboarding)');
    } catch (error) {
      Alert.alert('Sign up failed', (error as Error).message);
    } finally {
      setLoading(false);
    }
  };

  const inputStyle = {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    color: colors.text,
  };

  const fields = [
    { label: 'Full name', value: fullName, onChangeText: setFullName, placeholder: 'Jane Doe', autoComplete: 'name' as const, secure: false, autoCapitalize: 'words' as const },
    { label: 'Email', value: email, onChangeText: setEmail, placeholder: 'you@example.com', autoComplete: 'email' as const, secure: false, autoCapitalize: 'none' as const, keyboardType: 'email-address' as const },
    { label: 'Password', value: password, onChangeText: setPassword, placeholder: 'Min. 8 characters', autoComplete: 'password-new' as const, secure: true, autoCapitalize: 'none' as const },
  ];

  return (
    <AnimatedScreen>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} className="flex-1">
        <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
          <AnimatedScreenBody>
            <MotionView delay={0} variant="fadeDown" className="pt-12 pb-8">
              <Heading className="mb-2">Create your account</Heading>
              <BodyText muted>Start your motherhood journey with us</BodyText>
            </MotionView>

            <View className="gap-4">
              {fields.map((field, index) => (
                <Stagger key={field.label} index={index} baseDelay={120}>
                  <BodyText className="mb-2 font-medium">{field.label}</BodyText>
                  <TextInput
                    value={field.value}
                    onChangeText={field.onChangeText}
                    placeholder={field.placeholder}
                    placeholderTextColor={colors.textMuted}
                    autoCapitalize={field.autoCapitalize}
                    keyboardType={field.keyboardType}
                    secureTextEntry={field.secure}
                    autoComplete={field.autoComplete}
                    accessibilityLabel={field.label}
                    className="rounded-xl px-4 py-3.5 border text-base"
                    style={inputStyle}
                  />
                </Stagger>
              ))}
            </View>

            <View className="mt-8 gap-3">
              <Button title="Create Account" onPress={handleSignUp} loading={loading} fullWidth enterDelay={120 + fields.length * STAGGER_MS} />
              <Link href="/(auth)/sign-in" asChild>
                <Button title="Already have an account?" variant="ghost" fullWidth enterDelay={190 + fields.length * STAGGER_MS} />
              </Link>
            </View>
          </AnimatedScreenBody>
        </ScrollView>
      </KeyboardAvoidingView>
    </AnimatedScreen>
  );
}
