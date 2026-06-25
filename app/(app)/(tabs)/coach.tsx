import { useState } from 'react';
import { ScrollView, View, TextInput, KeyboardAvoidingView, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ScreenContainer, Heading, BodyText, Card, Button } from '@/shared/components/ui';
import { useTheme } from '@/core/hooks/useTheme';
import { usePremiumGate } from '@/features/subscription/api/subscription-api';
import { router } from 'expo-router';

const SAMPLE_MESSAGES = [
  { role: 'assistant' as const, content: "Hi! I'm your Mama & Me parenting coach. Ask me anything about your baby's development, feeding, sleep, or your own postpartum recovery. How can I help today?" },
];

export default function CoachScreen() {
  const { colors } = useTheme();
  const { isPremium } = usePremiumGate();
  const [message, setMessage] = useState('');
  const [messages, setMessages] = useState(SAMPLE_MESSAGES);

  if (!isPremium) {
    return (
      <SafeAreaView className="flex-1" style={{ backgroundColor: colors.background }}>
        <ScreenContainer className="justify-center items-center">
          <Heading className="text-center mb-3">AI Parenting Coach</Heading>
          <BodyText muted className="text-center mb-8 px-4">
            Get personalized, evidence-based parenting guidance powered by AI. Available with Premium.
          </BodyText>
          <Button title="Unlock Premium" onPress={() => router.push('/(app)/paywall')} />
        </ScreenContainer>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1" style={{ backgroundColor: colors.background }}>
      <KeyboardAvoidingView className="flex-1" behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScreenContainer className="flex-1">
          <Heading className="pt-4 mb-4">AI Coach</Heading>
          <ScrollView className="flex-1 mb-4" showsVerticalScrollIndicator={false}>
            {messages.map((msg, i) => (
              <View
                key={i}
                className={`mb-3 max-w-[85%] ${msg.role === 'user' ? 'self-end' : 'self-start'}`}
              >
                <Card style={{
                  backgroundColor: msg.role === 'user' ? colors.brand : colors.surface,
                  borderColor: msg.role === 'user' ? colors.brand : colors.border,
                }}>
                  <BodyText style={{ color: msg.role === 'user' ? '#FFF' : colors.textSecondary }}>
                    {msg.content}
                  </BodyText>
                </Card>
              </View>
            ))}
          </ScrollView>
          <View className="flex-row gap-2 pb-4">
            <TextInput
              value={message}
              onChangeText={setMessage}
              placeholder="Ask about feeding, sleep, development..."
              placeholderTextColor={colors.textMuted}
              accessibilityLabel="Message to AI coach"
              className="flex-1 rounded-2xl px-4 py-3 border"
              style={{ backgroundColor: colors.surface, borderColor: colors.border, color: colors.text }}
            />
            <Button title="Send" size="sm" onPress={() => {
              if (!message.trim()) return;
              setMessages((prev) => [...prev, { role: 'user', content: message }]);
              setMessage('');
            }} />
          </View>
        </ScreenContainer>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
