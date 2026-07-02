import { Modal, Pressable, Text, TextInput, View } from 'react-native';
import { useTheme } from '@/core/hooks/useTheme';
import { Card, BodyText, Button } from '@/shared/components/ui';
import { ProgressRing } from '@/features/dashboard/components/dashboard-components';
import type { ExerciseChallenge } from '@/features/nutrition/data/nutrition-guides';
import type { NutritionGuide } from '@/features/nutrition/data/nutrition-guides';

interface FilterChipProps {
  label: string;
  active: boolean;
  onPress: () => void;
}

export function FilterChip({ label, active, onPress }: FilterChipProps) {
  const { colors, typography, radii } = useTheme();

  return (
    <Pressable
      onPress={onPress}
      style={{
        paddingHorizontal: 14,
        paddingVertical: 8,
        borderRadius: radii.pill,
        backgroundColor: active ? colors.accent : colors.surface,
        borderWidth: 1,
        borderColor: active ? colors.accent : colors.border,
        marginRight: 8,
      }}
    >
      <Text style={[typography.label, { color: active ? '#FFF' : colors.text }]}>{label}</Text>
    </Pressable>
  );
}

interface ChallengeCardProps {
  challenge: ExerciseChallenge;
  locked: boolean;
  enrolled?: boolean;
  onPress: () => void;
}

export function ChallengeCard({ challenge, locked, enrolled, onPress }: ChallengeCardProps) {
  const { colors, typography, radii } = useTheme();

  return (
    <Pressable onPress={onPress}>
      <Card elevated style={{ marginBottom: 12 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 8 }}>
          <View style={{ flex: 1 }}>
            <Text style={typography.bodySemibold}>{challenge.title}</Text>
            <BodyText muted className="mt-1">{challenge.description}</BodyText>
            <Text style={[typography.caption, { marginTop: 6 }]}>
              {challenge.durationDays} days · {challenge.difficulty}
            </Text>
          </View>
          {locked ? (
            <View style={{ paddingHorizontal: 8, paddingVertical: 4, borderRadius: radii.sm, backgroundColor: colors.accent }}>
              <Text style={[typography.tabLabel, { color: '#FFF' }]}>PRO</Text>
            </View>
          ) : enrolled ? (
            <View style={{ paddingHorizontal: 8, paddingVertical: 4, borderRadius: radii.sm, backgroundColor: colors.successSurface }}>
              <Text style={[typography.tabLabel, { color: colors.success }]}>Active</Text>
            </View>
          ) : null}
        </View>
      </Card>
    </Pressable>
  );
}

interface GuideCardProps {
  guide: NutritionGuide;
  bookmarked?: boolean;
  onPress: () => void;
  onBookmark?: () => void;
}

export function GuideCard({ guide, bookmarked, onPress, onBookmark }: GuideCardProps) {
  const { colors, typography } = useTheme();

  return (
    <Pressable onPress={onPress}>
      <Card elevated style={{ marginBottom: 12 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 8 }}>
          <View style={{ flex: 1 }}>
            <Text style={typography.bodySemibold}>{guide.title}</Text>
            <BodyText muted className="mt-1">{guide.description}</BodyText>
            <Text style={[typography.caption, { marginTop: 6, color: colors.sage }]}>
              {guide.foods.slice(0, 3).join(' · ')}…
            </Text>
          </View>
          {onBookmark ? (
            <Pressable onPress={onBookmark} hitSlop={8}>
              <Text style={{ fontSize: 20 }}>{bookmarked ? '🔖' : '📑'}</Text>
            </Pressable>
          ) : null}
        </View>
      </Card>
    </Pressable>
  );
}

interface MetricSliderProps {
  label: string;
  emoji: string;
  value: number;
  onChange: (value: number) => void;
}

export function MetricSlider({ label, emoji, value, onChange }: MetricSliderProps) {
  const { colors, typography, radii } = useTheme();

  return (
    <View style={{ marginBottom: 16 }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 }}>
        <Text style={typography.label}>{emoji} {label}</Text>
        <Text style={typography.caption}>{value}/5</Text>
      </View>
      <View style={{ flexDirection: 'row', gap: 6 }}>
        {[1, 2, 3, 4, 5].map((n) => (
          <Pressable
            key={n}
            onPress={() => onChange(n)}
            style={{
              flex: 1,
              height: 36,
              borderRadius: radii.sm,
              backgroundColor: n <= value ? colors.accent : colors.surfaceMuted,
              alignItems: 'center',
              justifyContent: 'center',
              borderWidth: 1,
              borderColor: n <= value ? colors.accent : colors.border,
            }}
          >
            <Text style={[typography.label, { color: n <= value ? '#FFF' : colors.textMuted }]}>
              {n}
            </Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

interface FoodChipProps {
  label: string;
}

export function FoodChip({ label }: FoodChipProps) {
  const { colors, typography, radii } = useTheme();

  return (
    <View
      style={{
        paddingHorizontal: 10,
        paddingVertical: 6,
        borderRadius: radii.pill,
        backgroundColor: colors.sageLight,
        marginRight: 8,
        marginBottom: 8,
      }}
    >
      <Text style={[typography.caption, { color: colors.sage }]}>{label}</Text>
    </View>
  );
}

interface StreakBadgeProps {
  streak: number;
}

export function StreakBadge({ streak }: StreakBadgeProps) {
  const { colors, typography, radii } = useTheme();

  return (
    <View
      style={{
        alignSelf: 'flex-start',
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: radii.pill,
        backgroundColor: colors.warningSurface,
        borderWidth: 1,
        borderColor: colors.warning,
        marginBottom: 16,
      }}
    >
      <Text style={[typography.label, { color: colors.warning }]}>🔥 {streak} day streak</Text>
    </View>
  );
}

export function SearchBar({
  value,
  onChangeText,
  placeholder = 'Search…',
}: {
  value: string;
  onChangeText: (v: string) => void;
  placeholder?: string;
}) {
  const { colors, typography, radii } = useTheme();

  return (
    <TextInput
      value={value}
      onChangeText={onChangeText}
      placeholder={placeholder}
      placeholderTextColor={colors.textMuted}
      style={[
        typography.body,
        {
          backgroundColor: colors.surface,
          borderWidth: 1,
          borderColor: colors.border,
          borderRadius: radii.md,
          paddingHorizontal: 14,
          paddingVertical: 10,
          marginBottom: 16,
          color: colors.text,
        },
      ]}
    />
  );
}

export function PremiumLock() {
  const { colors, typography, radii } = useTheme();
  return (
    <View
      style={{
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: radii.sm,
        backgroundColor: colors.accent,
      }}
    >
      <Text style={[typography.tabLabel, { color: '#FFF' }]}>PRO</Text>
    </View>
  );
}

interface MetaBadgesProps {
  items: string[];
}

export function MetaBadges({ items }: MetaBadgesProps) {
  const { colors, typography, radii } = useTheme();
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 16 }}>
      {items.map((item) => (
        <View
          key={item}
          style={{
            paddingHorizontal: 10,
            paddingVertical: 4,
            borderRadius: radii.pill,
            backgroundColor: colors.surfaceMuted,
            borderWidth: 1,
            borderColor: colors.border,
          }}
        >
          <Text style={typography.caption}>{item}</Text>
        </View>
      ))}
    </View>
  );
}

interface TaskCardProps {
  title: string;
  task: string;
  done?: boolean;
}

export function TaskCard({ title, task, done }: TaskCardProps) {
  const { colors } = useTheme();
  return (
    <Card
      elevated
      style={{
        marginBottom: 20,
        borderLeftWidth: 4,
        borderLeftColor: done ? colors.success : colors.accent,
        opacity: done ? 0.85 : 1,
      }}
    >
      <BodyText semibold style={{ marginBottom: 8 }}>
        {done ? '✓ ' : ''}{title}
      </BodyText>
      <BodyText>{task}</BodyText>
    </Card>
  );
}

interface CelebrationModalProps {
  visible: boolean;
  title: string;
  message: string;
  onClose: () => void;
}

export function CelebrationModal({ visible, title, message, onClose }: CelebrationModalProps) {
  const { typography, radii } = useTheme();
  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.45)', justifyContent: 'center', padding: 24 }}>
        <View style={{ backgroundColor: '#FFF', borderRadius: radii.lg, padding: 24, alignItems: 'center' }}>
          <Text style={{ fontSize: 56, marginBottom: 12 }}>🎉</Text>
          <Text style={[typography.h2, { textAlign: 'center', marginBottom: 8 }]}>{title}</Text>
          <Text style={[typography.body, { textAlign: 'center', marginBottom: 20 }]}>{message}</Text>
          <Button title="Continue" fullWidth onPress={onClose} />
        </View>
      </View>
    </Modal>
  );
}

interface CalendarHeatmapProps {
  dates: string[];
}

export function CalendarHeatmap({ dates }: CalendarHeatmapProps) {
  const { colors, typography, radii } = useTheme();
  const dateSet = new Set(dates);
  const days: { label: string; key: string; active: boolean }[] = [];
  for (let i = 13; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    days.push({
      key,
      label: d.toLocaleDateString('en-US', { weekday: 'narrow' }),
      active: dateSet.has(key),
    });
  }

  return (
    <View style={{ marginBottom: 20 }}>
      <Text style={[typography.label, { marginBottom: 8 }]}>Activity (last 2 weeks)</Text>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        {days.map((day) => (
          <View key={day.key} style={{ alignItems: 'center', gap: 4 }}>
            <View
              style={{
                width: 18,
                height: 18,
                borderRadius: 4,
                backgroundColor: day.active ? colors.accent : colors.surfaceMuted,
              }}
            />
            <Text style={{ fontSize: 9, color: colors.textMuted }}>{day.label}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

interface EnrollmentCardProps {
  title: string;
  subtitle: string;
  progress: number;
  streak: number;
  status?: string;
  onPress: () => void;
  onResume?: () => void;
}

export function EnrollmentCard({
  title,
  subtitle,
  progress,
  streak,
  status,
  onPress,
  onResume,
}: EnrollmentCardProps) {
  const { colors, typography } = useTheme();
  return (
    <Pressable onPress={onPress}>
      <Card elevated style={{ marginBottom: 12 }}>
        <View style={{ flexDirection: 'row', gap: 14, alignItems: 'center' }}>
          <ProgressRing progress={progress} size={56} />
          <View style={{ flex: 1 }}>
            <Text style={typography.bodySemibold}>{title}</Text>
            <Text style={typography.caption}>{subtitle}</Text>
            <Text style={typography.caption}>🔥 {streak} day streak</Text>
            {status ? <Text style={[typography.caption, { color: colors.warning }]}>{status}</Text> : null}
          </View>
        </View>
        {onResume ? (
          <Pressable onPress={onResume} style={{ marginTop: 10 }}>
            <Text style={typography.link}>Resume challenge</Text>
          </Pressable>
        ) : null}
      </Card>
    </Pressable>
  );
}

interface QuickLogGridProps {
  items: { label: string; emoji: string; onPress: () => void }[];
}

export function QuickLogGrid({ items }: QuickLogGridProps) {
  const { colors, typography, radii, shadows } = useTheme();
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 20 }}>
      {items.map((item) => (
        <Pressable
          key={item.label}
          onPress={item.onPress}
          style={({ pressed }) => [
            {
              width: '30%',
              minWidth: 100,
              flexGrow: 1,
              paddingVertical: 14,
              borderRadius: radii.md,
              backgroundColor: colors.surface,
              borderWidth: 1,
              borderColor: colors.border,
              alignItems: 'center',
              opacity: pressed ? 0.9 : 1,
            },
            shadows.card,
          ]}
        >
          <Text style={{ fontSize: 24, marginBottom: 6 }}>{item.emoji}</Text>
          <Text style={[typography.caption, { textAlign: 'center' }]}>{item.label}</Text>
        </Pressable>
      ))}
    </View>
  );
}

interface SwapSheetProps {
  visible: boolean;
  title: string;
  options: string[];
  onSelect: (option: string) => void;
  onClose: () => void;
}

export function SwapSheet({ visible, title, options, onSelect, onClose }: SwapSheetProps) {
  const { colors, typography, radii } = useTheme();
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable
        style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'flex-end' }}
        onPress={onClose}
      >
        <Pressable
          style={{
            backgroundColor: colors.surface,
            borderTopLeftRadius: radii.lg,
            borderTopRightRadius: radii.lg,
            padding: 20,
            paddingBottom: 32,
          }}
          onPress={(e) => e.stopPropagation()}
        >
          <Text style={[typography.h3, { marginBottom: 16 }]}>{title}</Text>
          {options.map((option) => (
            <Button
              key={option}
              title={option}
              variant="outline"
              fullWidth
              onPress={() => onSelect(option)}
            />
          ))}
          <View style={{ height: 8 }} />
          <Button title="Cancel" variant="ghost" fullWidth onPress={onClose} />
        </Pressable>
      </Pressable>
    </Modal>
  );
}
