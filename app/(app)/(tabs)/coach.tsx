import { useState } from 'react';
import { ScrollView, View, TextInput, KeyboardAvoidingView, Platform } from 'react-native';
import {
  AnimatedScreen,
  AnimatedScreenBody,
  Heading,
  BodyText,
  Card,
  Button,
  MotionView,
  STAGGER_MS,
  AppHeader,
} from '@/shared/components/ui';
import { useTheme } from '@/core/hooks/useTheme';
import { usePremiumGate } from '@/features/subscription/api/subscription-api';
import { router } from 'expo-router';

const SAMPLE_MESSAGES: CoachMessage[] = [
  { role: 'assistant', content: "Hi! I'm your Mama & Me parenting coach. Ask me anything about your baby's development, feeding, sleep, or your own postpartum recovery. How can I help today?" },
];

type CoachMessage = { role: 'user' | 'assistant'; content: string };

export default function CoachScreen() {
  const { colors, typography, radii } = useTheme();
  const { isPremium } = usePremiumGate();
  const [message, setMessage] = useState('');
  const [messages, setMessages] = useState(SAMPLE_MESSAGES);

  if (!isPremium) {
    return (
      <AnimatedScreen>
        <AnimatedScreenBody className="justify-center items-center">
          <MotionView delay={0} variant="zoomIn">
            <Heading className="text-center mb-3">AI Parenting Coach</Heading>
          </MotionView>
          <MotionView delay={120} variant="fadeIn">
            <BodyText muted className="text-center mb-8 px-4">
              Get personalized, evidence-based parenting guidance powered by AI. Available with Premium.
            </BodyText>
          </MotionView>
          <Button title="Unlock Premium" enterDelay={240} onPress={() => router.push('/(app)/paywall')} />
        </AnimatedScreenBody>
      </AnimatedScreen>
    );
  }

  return (
    <AnimatedScreen ambient={false}>
      <AppHeader title="AI Coach" subtitle="Personalized parenting guidance" />
      <KeyboardAvoidingView className="flex-1" behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <AnimatedScreenBody className="flex-1 pt-2">
          <ScrollView className="flex-1 mb-4" showsVerticalScrollIndicator={false}>
            {messages.map((msg, i) => (
              <View
                key={i}
                className={`mb-3 max-w-[85%] ${msg.role === 'user' ? 'self-end' : 'self-start'}`}
              >
                <Card
                  enterDelay={100 + i * STAGGER_MS}
                  elevated
                  style={{
                    backgroundColor: msg.role === 'user' ? colors.cta : colors.surface,
                    borderColor: msg.role === 'user' ? colors.accentDark : colors.border,
                  }}
                >
                  <BodyText style={{ color: msg.role === 'user' ? colors.ctaText : colors.text }}>
                    {msg.content}
                  </BodyText>
                </Card>
              </View>
            ))}
          </ScrollView>
          <MotionView delay={300} className="flex-row gap-2 pb-4">
            <TextInput
              value={message}
              onChangeText={setMessage}
              placeholder="Ask about feeding, sleep, development..."
              placeholderTextColor={colors.textMuted}
              accessibilityLabel="Message to AI coach"
              className="flex-1 px-4 py-3 border"
              style={{
                ...typography.body,
                backgroundColor: colors.surface,
                borderColor: colors.borderStrong,
                borderRadius: radii.md,
                borderWidth: 1,
                color: colors.text,
              }}
            />
            <Button title="Send" size="sm" onPress={() => {
              if (!message.trim()) return;
              setMessages((prev) => [...prev, { role: 'user', content: message }]);
              setMessage('');
            }} />
          </MotionView>
        </AnimatedScreenBody>
      </KeyboardAvoidingView>
    </AnimatedScreen>
  );
}
