import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { router } from 'expo-router';
import { useTheme } from '@/core/hooks/useTheme';
import { Card, BodyText, Button } from '@/shared/components/ui';
import { levelProgress } from '@/features/gamification/lib/levels';
import type {
  ActivityResult,
  GamificationBadge,
  GamificationProfile,
  GamificationReward,
  PeriodChallenge,
} from '@/features/gamification/types';
import { CelebrationModal } from '@/features/health/components/health-components';

const METRIC_EMOJI: Record<string, string> = {
  water_intake: '💧',
  walking: '👟',
  reading: '📚',
  family_bonding: '💕',
  weight_loss: '⚖️',
};

function XpProgressBar({ progress }: { progress: number }) {
  const { colors, radii } = useTheme();
  const clamped = Math.min(1, Math.max(0, progress));

  return (
    <View
      style={{
        height: 8,
        borderRadius: radii.pill,
        backgroundColor: colors.surfaceMuted,
        overflow: 'hidden',
        marginBottom: 8,
      }}
    >
      <View
        style={{
          height: '100%',
          width: `${clamped * 100}%`,
          backgroundColor: colors.accent,
          borderRadius: radii.pill,
        }}
      />
    </View>
  );
}

export function GamificationSummaryCard({
  profile,
  dailyCompleted,
  dailyTotal,
  loading,
  onPress,
}: {
  profile?: GamificationProfile | null;
  dailyCompleted: number;
  dailyTotal: number;
  loading?: boolean;
  onPress: () => void;
}) {
  const { colors, typography } = useTheme();

  if (loading && !profile) {
    return (
      <Card elevated style={{ marginBottom: 16 }}>
        <BodyText muted>Loading rewards…</BodyText>
      </Card>
    );
  }

  if (!profile) return null;

  const progress = levelProgress(profile.total_xp);

  return (
    <Card elevated onPress={onPress} style={{ marginBottom: 16 }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 }}>
        <BodyText semibold>
          {profile.level_icon} Level {profile.level} · {profile.level_title}
        </BodyText>
        <Text style={[typography.caption, { color: colors.warning }]}>🔥 {profile.global_streak}</Text>
      </View>
      <XpProgressBar progress={progress} />
      <Text style={[typography.caption, { marginBottom: 8 }]}>
        {profile.spendable_points} points · {dailyCompleted}/{dailyTotal} daily goals
      </Text>
      <Button title="Open rewards hub" size="sm" variant="outline" onPress={onPress} />
    </Card>
  );
}

export function LevelHeader({ profile }: { profile: GamificationProfile }) {
  const { colors, typography, radii } = useTheme();
  const progress = levelProgress(profile.total_xp);

  return (
    <Card elevated style={{ marginBottom: 20 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16 }}>
        <View
          style={{
            width: 72,
            height: 72,
            borderRadius: radii.pill,
            backgroundColor: colors.surfaceMuted,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Text style={{ fontSize: 36 }}>{profile.level_icon}</Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={typography.h3}>Level {profile.level}</Text>
          <Text style={[typography.body, { color: colors.textMuted, marginBottom: 8 }]}>
            {profile.level_title}
          </Text>
          <XpProgressBar progress={progress} />
          <Text style={[typography.caption, { marginTop: 6 }]}>
            {profile.total_xp} XP · {profile.spendable_points} points
          </Text>
        </View>
      </View>
      <View style={{ flexDirection: 'row', gap: 12, marginTop: 16 }}>
        <View
          style={{
            flex: 1,
            padding: 12,
            borderRadius: radii.md,
            backgroundColor: colors.warningSurface,
            borderWidth: 1,
            borderColor: colors.warning,
          }}
        >
          <Text style={typography.caption}>Current streak</Text>
          <Text style={typography.h3}>🔥 {profile.global_streak}</Text>
        </View>
        <View
          style={{
            flex: 1,
            padding: 12,
            borderRadius: radii.md,
            backgroundColor: colors.surfaceMuted,
            borderWidth: 1,
            borderColor: colors.border,
          }}
        >
          <Text style={typography.caption}>Best streak</Text>
          <Text style={typography.h3}>🏆 {profile.global_best_streak}</Text>
        </View>
      </View>
    </Card>
  );
}

export function ChallengeGoalCard({
  challenge,
  onLog,
  onComplete,
  logging,
}: {
  challenge: PeriodChallenge;
  onLog: (value: number) => void;
  onComplete: () => void;
  logging?: boolean;
}) {
  const { colors, typography, radii } = useTheme();
  const emoji = challenge.metric ? METRIC_EMOJI[challenge.metric] ?? '🎯' : '🎯';
  const progress =
    challenge.target_value > 0
      ? Math.min(1, challenge.current_value / challenge.target_value)
      : 0;

  return (
    <Card
      elevated
      style={{
        marginBottom: 12,
        opacity: challenge.is_completed ? 0.85 : 1,
        borderLeftWidth: 4,
        borderLeftColor: challenge.is_completed ? colors.success : colors.accent,
      }}
    >
      <View style={{ flexDirection: 'row', gap: 12, marginBottom: 8 }}>
        <Text style={{ fontSize: 28 }}>{emoji}</Text>
        <View style={{ flex: 1 }}>
          <Text style={typography.bodySemibold}>{challenge.title}</Text>
          <Text style={typography.caption}>{challenge.description}</Text>
        </View>
      </View>
      <XpProgressBar progress={progress} />
      <Text style={[typography.caption, { marginBottom: 12 }]}>
        {challenge.current_value}/{challenge.target_value} {challenge.target_unit ?? ''} · +
        {challenge.xp_reward} XP
      </Text>
      {challenge.is_completed ? (
        <Text style={[typography.label, { color: colors.success }]}>✓ Completed</Text>
      ) : (
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <Pressable
            onPress={() => onLog(1)}
            disabled={logging}
            style={{
              flex: 1,
              paddingVertical: 10,
              borderRadius: radii.md,
              borderWidth: 1,
              borderColor: colors.border,
              alignItems: 'center',
            }}
          >
            <Text style={typography.caption}>+1</Text>
          </Pressable>
          <Button
            title="Mark done"
            size="sm"
            style={{ flex: 2 }}
            loading={logging}
            onPress={onComplete}
          />
        </View>
      )}
    </Card>
  );
}

export function BadgeGrid({ badges }: { badges: GamificationBadge[] }) {
  const { colors, typography, radii } = useTheme();

  if (badges.length === 0) {
    return <BodyText muted>No badges yet — complete challenges to earn your first!</BodyText>;
  }

  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
      {badges.map((badge) => {
        const locked = !badge.earned;
        const secret = locked && badge.is_secret;
        return (
          <View
            key={badge.slug}
            style={{
              width: '30%',
              minWidth: 96,
              padding: 10,
              borderRadius: radii.md,
              backgroundColor: locked ? colors.surfaceMuted : colors.successSurface,
              borderWidth: 1,
              borderColor: locked ? colors.border : colors.accent,
              alignItems: 'center',
              opacity: locked ? 0.6 : 1,
            }}
          >
            <Text style={{ fontSize: 28, marginBottom: 4 }}>
              {secret ? '❓' : badge.icon_emoji}
            </Text>
            <Text style={[typography.caption, { textAlign: 'center' }]} numberOfLines={2}>
              {secret ? 'Secret badge' : badge.title}
            </Text>
          </View>
        );
      })}
    </View>
  );
}

export function RewardShopCard({
  reward,
  onRedeem,
  redeeming,
}: {
  reward: GamificationReward;
  onRedeem: () => void;
  redeeming?: boolean;
}) {
  const { typography } = useTheme();

  return (
    <Card elevated style={{ marginBottom: 12 }}>
      <View style={{ flexDirection: 'row', gap: 12, alignItems: 'center' }}>
        <Text style={{ fontSize: 32 }}>{reward.icon_emoji}</Text>
        <View style={{ flex: 1 }}>
          <Text style={typography.bodySemibold}>{reward.title}</Text>
          <Text style={typography.caption}>{reward.description}</Text>
          <Text style={[typography.caption, { marginTop: 4 }]}>{reward.cost_points} points</Text>
        </View>
        <Button
          title="Redeem"
          size="sm"
          variant={reward.can_afford ? 'primary' : 'outline'}
          disabled={!reward.can_afford}
          loading={redeeming}
          onPress={onRedeem}
        />
      </View>
    </Card>
  );
}

export function ActivityCelebration({
  result,
  onClose,
}: {
  result: ActivityResult | null;
  onClose: () => void;
}) {
  const [visible, setVisible] = useState(Boolean(result));

  if (!result) return null;

  const badgeText =
    result.badges_unlocked.length > 0
      ? ` New badge: ${result.badges_unlocked.map((b) => b.icon_emoji).join(' ')}`
      : '';

  return (
    <CelebrationModal
      visible={visible}
      title={`+${result.xp_earned} XP`}
      message={`You earned ${result.points_earned} points. Streak: ${result.global_streak} days.${badgeText}`}
      onClose={() => {
        setVisible(false);
        onClose();
      }}
    />
  );
}

export function openGamificationHub() {
  router.push('/(app)/gamification' as never);
}
