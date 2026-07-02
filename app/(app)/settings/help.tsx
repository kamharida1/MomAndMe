import { useEffect, useMemo, useState } from 'react';
import { Alert, Linking, ScrollView, View } from 'react-native';
import {
  AnimatedScreen,
  AnimatedScreenBody,
  AppHeader,
  BodyText,
  Button,
  EmptyState,
  ErrorState,
  LoadingSkeleton,
  TextField,
} from '@/shared/components/ui';
import { useTheme } from '@/core/hooks/useTheme';
import { FAQ_ITEMS } from '@/features/settings/data/faq-data';
import {
  AccordionItem,
  VersionLabel,
} from '@/features/settings/components/settings-extra-components';

export default function HelpSupportScreen() {
  const { colors } = useTheme();
  const [search, setSearch] = useState('');
  const [expandedId, setExpandedId] = useState<string | null>(FAQ_ITEMS[0]?.id ?? null);
  const [feedback, setFeedback] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState<'loading' | 'loaded' | 'error'>('loading');

  useEffect(() => {
    const timer = setTimeout(() => setStatus('loaded'), 300);
    return () => clearTimeout(timer);
  }, []);

  const filtered = useMemo(() => {
    if (!search.trim()) return FAQ_ITEMS;
    const q = search.toLowerCase();
    return FAQ_ITEMS.filter(
      (item) => item.question.toLowerCase().includes(q) || item.answer.toLowerCase().includes(q)
    );
  }, [search]);

  const submitFeedback = async () => {
    if (!feedback.trim()) {
      Alert.alert('Write feedback', 'Tell us what we can improve.');
      return;
    }
    setSubmitting(true);
    try {
      await new Promise((r) => setTimeout(r, 800));
      Alert.alert('Thank you!', 'Your feedback helps us improve Mama & Me.');
      setFeedback('');
    } catch {
      setStatus('error');
    } finally {
      setSubmitting(false);
    }
  };

  if (status === 'loading') {
    return (
      <AnimatedScreen ambient={false}>
        <AppHeader title="Help & support" showBack />
        <LoadingSkeleton message="Loading help articles…" />
      </AnimatedScreen>
    );
  }

  if (status === 'error') {
    return (
      <AnimatedScreen ambient={false}>
        <AppHeader title="Help & support" showBack />
        <ErrorState
          title="Feedback failed"
          message="Could not send your message. Try again."
          actionLabel="Retry"
          onAction={() => setStatus('loaded')}
        />
      </AnimatedScreen>
    );
  }

  return (
    <AnimatedScreen ambient={false}>
      <AppHeader title="Help & support" showBack subtitle="FAQ & contact" />
      <ScrollView style={{ backgroundColor: colors.background }}>
        <AnimatedScreenBody className="pt-4 pb-8">
          <TextField
            label="Search FAQ"
            value={search}
            onChangeText={setSearch}
            placeholder="Sleep, premium, vaccines…"
          />

          {filtered.length === 0 ? (
            <EmptyState emoji="🔍" title="No results" message="Try a different search term." />
          ) : (
            <View
              style={{
                borderWidth: 1,
                borderColor: colors.border,
                borderRadius: 8,
                overflow: 'hidden',
                marginBottom: 24,
              }}
            >
              {filtered.map((item) => (
                <AccordionItem
                  key={item.id}
                  question={item.question}
                  answer={item.answer}
                  expanded={expandedId === item.id}
                  onToggle={() => setExpandedId(expandedId === item.id ? null : item.id)}
                />
              ))}
            </View>
          )}

          <BodyText semibold style={{ marginBottom: 8 }}>Contact</BodyText>
          <Button
            title="Email support"
            variant="outline"
            fullWidth
            onPress={() => void Linking.openURL('mailto:hello@mamaandme.app')}
          />

          <BodyText semibold style={{ marginTop: 24, marginBottom: 8 }}>Send feedback</BodyText>
          <TextField
            label="Your feedback"
            value={feedback}
            onChangeText={setFeedback}
            placeholder="What can we do better?"
            multiline
          />
          <Button title="Submit feedback" fullWidth loading={submitting} onPress={() => void submitFeedback()} />

          <VersionLabel />
        </AnimatedScreenBody>
      </ScrollView>
    </AnimatedScreen>
  );
}
