import { useEffect, useState } from 'react';
import { Alert } from 'react-native';
import { router } from 'expo-router';
import {
  AnimatedScreen,
  AnimatedScreenBody,
  AppHeader,
  BodyText,
  Button,
  ErrorState,
  Heading,
  LoadingSkeleton,
  MotionView,
} from '@/shared/components/ui';
import { subscriptionApi } from '@/features/subscription/api/subscription-api';
import { SAMPLE_QUESTIONS } from '@/features/coach/data/coach-mock';
import {
  CoachFeatureList,
  DailyBriefingCard,
  SampleQuestionChips,
} from '@/features/coach/components/coach-components';
import { useCoachDailyBriefing } from '@/features/coach/hooks/useCoachReply';
import { useActiveChild } from '@/features/child/hooks/useActiveChild';
import { useCoachStore } from '@/features/coach/stores/coach-store';
import { useCoachSessions } from '@/features/coach/hooks/useCoachSessions';
import { useSubscriptionStore } from '@/core/stores';

export default function CoachScreen() {
  const { isPremium, isLoading } = useSubscriptionStore();
  const { seedIfEmpty } = useCoachStore();
  const { useRemote, createSession } = useCoachSessions();
  const [entitlementError, setEntitlementError] = useState(false);
  const [checking, setChecking] = useState(true);
  const [starting, setStarting] = useState(false);
  const activeChild = useActiveChild();
  const { briefing, loading: briefingLoading, refresh: refreshBriefing } = useCoachDailyBriefing(
    activeChild?.id
  );

  useEffect(() => {
    const check = async () => {
      setChecking(true);
      setEntitlementError(false);
      try {
        await subscriptionApi.getCustomerInfo();
      } catch {
        setEntitlementError(true);
      } finally {
        setChecking(false);
      }
    };
    void check();
  }, []);

  useEffect(() => {
    if (!isPremium || useRemote) return;
    seedIfEmpty();
  }, [isPremium, seedIfEmpty, useRemote]);

  if (checking || isLoading) {
    return (
      <AnimatedScreen ambient={false}>
        <AppHeader title="AI Coach" large />
        <LoadingSkeleton message="Checking subscription…" />
      </AnimatedScreen>
    );
  }

  if (entitlementError) {
    return (
      <AnimatedScreen ambient={false}>
        <AppHeader title="AI Coach" large />
        <ErrorState
          title="Subscription check failed"
          message="We couldn't verify your plan. Check your connection and try again."
          actionLabel="Retry"
          onAction={() => {
            setChecking(true);
            void subscriptionApi
              .getCustomerInfo()
              .then(() => setEntitlementError(false))
              .catch(() => setEntitlementError(true))
              .finally(() => setChecking(false));
          }}
        />
      </AnimatedScreen>
    );
  }

  if (!isPremium) {
    return (
      <AnimatedScreen ambient={false}>
        <AppHeader title="AI Coach" subtitle="Personalized parenting guidance" large />
        <AnimatedScreenBody variant="tab">
          <MotionView delay={0} variant="zoomIn">
            <Heading className="text-center mb-3">Your AI parenting coach</Heading>
          </MotionView>
          <MotionView delay={80} variant="fadeIn">
            <BodyText muted className="text-center mb-6 px-2">
              Get evidence-based answers about sleep, feeding, development, and postpartum recovery — anytime.
            </BodyText>
          </MotionView>

          <CoachFeatureList />

          <BodyText semibold className="mb-3">Try asking</BodyText>
          <SampleQuestionChips
            questions={SAMPLE_QUESTIONS}
            onSelect={() => router.push('/(app)/paywall')}
          />

          <Button title="Unlock Premium" fullWidth onPress={() => router.push('/(app)/paywall')} />
          <Button
            title="Preview sample questions"
            variant="outline"
            fullWidth
            className="mt-3"
            onPress={() => router.push('/(app)/paywall')}
          />
        </AnimatedScreenBody>
      </AnimatedScreen>
    );
  }

  return (
    <AnimatedScreen ambient={false}>
      <AppHeader title="AI Coach" subtitle="Premium coaching" large />
      <AnimatedScreenBody variant="tab">
        <DailyBriefingCard
          tip={briefing?.tip}
          encouragement={briefing?.encouragement}
          loading={briefingLoading}
          onRefresh={useRemote ? refreshBriefing : undefined}
        />
        <BodyText muted className="mb-6">
          Resume a conversation or start a new topic with your parenting coach.
        </BodyText>
        <Button
          title="Open conversations"
          fullWidth
          className="mb-3"
          onPress={() => router.push('/(app)/coach' as never)}
        />
        <Button
          title="Start new chat"
          variant="secondary"
          fullWidth
          loading={starting}
          onPress={() => {
            if (starting) return;
            setStarting(true);
            void createSession('New conversation')
              .then((id) => {
                router.push({ pathname: '/(app)/coach/[sessionId]' as never, params: { sessionId: id } });
              })
              .catch(() => Alert.alert('Could not start chat', 'Please try again.'))
              .finally(() => setStarting(false));
          }}
        />
      </AnimatedScreenBody>
    </AnimatedScreen>
  );
}
