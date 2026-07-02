import { useEffect, useMemo, useState } from 'react';
import { ScrollView } from 'react-native';
import { router } from 'expo-router';
import {
  AnimatedScreen,
  AnimatedScreenBody,
  AppHeader,
  BodyText,
  Button,
  Card,
  ErrorState,
  LoadingSkeleton,
} from '@/shared/components/ui';
import { useTheme } from '@/core/hooks/useTheme';
import { EXERCISE_CHALLENGES } from '@/features/nutrition/data/nutrition-guides';
import { usePremiumGate } from '@/features/subscription/api/subscription-api';
import { useChallengeStore, CHALLENGE_CATEGORIES } from '@/features/challenges/stores/challenge-store';
import { ChallengeCard, FilterChip, SearchBar } from '@/features/health/components/health-components';

export default function ChallengeCatalogScreen() {
  const { colors } = useTheme();
  const { isLocked } = usePremiumGate();
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<'loading' | 'loaded' | 'error'>('loading');
  const { getEnrollment, getActive } = useChallengeStore();
  const active = getActive();

  useEffect(() => {
    const timer = setTimeout(() => setStatus('loaded'), 400);
    return () => clearTimeout(timer);
  }, []);

  const filtered = useMemo(() => {
    let list = filter === 'all' ? EXERCISE_CHALLENGES : EXERCISE_CHALLENGES.filter((c) => c.category === filter);
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(
        (c) => c.title.toLowerCase().includes(q) || c.description.toLowerCase().includes(q)
      );
    }
    return list;
  }, [filter, search]);

  const featured = EXERCISE_CHALLENGES[0] ?? null;

  if (status === 'loading') {
    return (
      <AnimatedScreen ambient={false}>
        <AppHeader title="Challenges" showBack />
        <LoadingSkeleton message="Loading challenges…" />
      </AnimatedScreen>
    );
  }

  if (status === 'error') {
    return (
      <AnimatedScreen ambient={false}>
        <AppHeader title="Challenges" showBack />
        <ErrorState title="Could not load catalog" message="Pull to refresh or try again." actionLabel="Retry" onAction={() => setStatus('loading')} />
      </AnimatedScreen>
    );
  }

  return (
    <AnimatedScreen ambient={false}>
      <AppHeader title="Challenges" showBack subtitle="Fitness & wellness programs" />
      <ScrollView style={{ backgroundColor: colors.background }}>
        <AnimatedScreenBody className="pt-4 pb-8">
          {active ? (
            <Card
              elevated
              onPress={() => router.push('/(app)/challenges/active' as never)}
              style={{ marginBottom: 16, borderLeftWidth: 4, borderLeftColor: colors.accent }}
            >
              <BodyText semibold>Continue active challenge</BodyText>
              <BodyText muted>Day {active.currentDay} · {active.streak} day streak</BodyText>
            </Card>
          ) : null}

          {featured ? (
            <Card muted elevated style={{ marginBottom: 20 }}>
              <BodyText semibold style={{ marginBottom: 4 }}>⭐ Featured</BodyText>
              <BodyText>{featured.title}</BodyText>
              <BodyText muted className="mt-1">{featured.description}</BodyText>
              <Button
                title="View challenge"
                size="sm"
                className="mt-3"
                onPress={() =>
                  router.push({ pathname: '/(app)/challenges/[id]' as never, params: { id: featured.id } })
                }
              />
            </Card>
          ) : null}

          <SearchBar value={search} onChangeText={setSearch} placeholder="Search challenges…" />

          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 16 }}>
            {CHALLENGE_CATEGORIES.map((cat) => (
              <FilterChip key={cat.id} label={cat.label} active={filter === cat.id} onPress={() => setFilter(cat.id)} />
            ))}
          </ScrollView>

          {filtered.length === 0 ? (
            <BodyText muted>No challenges match your filters.</BodyText>
          ) : (
            filtered.map((challenge) => (
              <ChallengeCard
                key={challenge.id}
                challenge={challenge}
                locked={isLocked(challenge.isPremium)}
                enrolled={getEnrollment(challenge.id)?.status === 'active'}
                onPress={() =>
                  router.push({ pathname: '/(app)/challenges/[id]' as never, params: { id: challenge.id } })
                }
              />
            ))
          )}

          <Button title="View progress & history" variant="outline" fullWidth onPress={() => router.push('/(app)/challenges/progress' as never)} />
        </AnimatedScreenBody>
      </ScrollView>
    </AnimatedScreen>
  );
}
