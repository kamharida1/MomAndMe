import { useState } from 'react';
import { Modal, Pressable, Text, TextInput, View } from 'react-native';
import { useTheme } from '@/core/hooks/useTheme';
import { Card, BodyText, Button } from '@/shared/components/ui';
import type { Milestone } from '@/features/guidance/data/milestones';
import type { MilestoneStatus } from '@/features/milestones/stores/milestone-store';
import { MILESTONE_CATEGORY_LABELS } from '@/features/milestones/stores/milestone-store';
import type { FeedType } from '@/features/feeding/stores/feeding-store';
import type { SleepQuality } from '@/features/sleep/stores/sleep-store';
import type { Routine, RoutineType } from '@/features/routines/stores/routine-store';
import { ROUTINE_TYPE_EMOJI } from '@/features/routines/stores/routine-store';

export type MilestoneFilter = 'all' | 'pending' | 'achieved';

interface CategoryFilterProps {
  value: MilestoneFilter;
  onChange: (value: MilestoneFilter) => void;
}

export function MilestoneFilterTabs({ value, onChange }: CategoryFilterProps) {
  const { colors, typography, radii } = useTheme();
  const tabs: { id: MilestoneFilter; label: string }[] = [
    { id: 'all', label: 'All' },
    { id: 'pending', label: 'Pending' },
    { id: 'achieved', label: 'Achieved' },
  ];

  return (
    <View style={{ flexDirection: 'row', gap: 8, marginBottom: 16 }}>
      {tabs.map((tab) => {
        const active = value === tab.id;
        return (
          <Pressable
            key={tab.id}
            onPress={() => onChange(tab.id)}
            style={{
              paddingHorizontal: 14,
              paddingVertical: 8,
              borderRadius: radii.pill,
              backgroundColor: active ? colors.accent : colors.surface,
              borderWidth: 1,
              borderColor: active ? colors.accent : colors.border,
            }}
          >
            <Text style={[typography.label, { color: active ? '#FFF' : colors.text }]}>
              {tab.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

interface MilestoneCardProps {
  milestone: Milestone;
  status: MilestoneStatus;
  onPress: () => void;
  onMarkAchieved?: () => void;
}

export function MilestoneCard({ milestone, status, onPress, onMarkAchieved }: MilestoneCardProps) {
  const { colors, typography, radii } = useTheme();
  const achieved = status === 'achieved';

  return (
    <Pressable onPress={onPress}>
      <Card elevated style={{ marginBottom: 10, opacity: status === 'skipped' ? 0.6 : 1 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 8 }}>
          <View style={{ flex: 1 }}>
            <Text style={[typography.bodySemibold, achieved ? { color: colors.success } : null]}>
              {achieved ? '✓ ' : ''}{milestone.title}
            </Text>
            <BodyText muted className="mt-1">{milestone.description}</BodyText>
            <Text style={[typography.caption, { marginTop: 6 }]}>
              Typical: {milestone.ageRangeMonths[0]}–{milestone.ageRangeMonths[1]} mo
            </Text>
          </View>
          <View
            style={{
              paddingHorizontal: 8,
              paddingVertical: 4,
              borderRadius: radii.sm,
              backgroundColor: colors.sageLight,
              alignSelf: 'flex-start',
            }}
          >
            <Text style={{ fontSize: 11, fontFamily: 'Inter_600SemiBold', color: colors.sage }}>
              {MILESTONE_CATEGORY_LABELS[milestone.category] ?? milestone.category}
            </Text>
          </View>
        </View>
        {status === 'pending' && onMarkAchieved ? (
          <Pressable onPress={onMarkAchieved} style={{ marginTop: 10 }}>
            <Text style={typography.link}>Mark achieved</Text>
          </Pressable>
        ) : null}
      </Card>
    </Pressable>
  );
}

interface StatusBadgeProps {
  status: 'upcoming' | 'completed' | 'overdue';
}

export function StatusBadge({ status }: StatusBadgeProps) {
  const { colors, typography, radii } = useTheme();
  const styles = {
    upcoming: { bg: colors.warningSurface, color: colors.warning, label: 'Upcoming' },
    completed: { bg: colors.successSurface, color: colors.success, label: 'Done' },
    overdue: { bg: colors.errorSurface, color: colors.error, label: 'Overdue' },
  }[status];

  return (
    <View
      style={{
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: radii.sm,
        backgroundColor: styles.bg,
      }}
    >
      <Text style={[typography.tabLabel, { color: styles.color }]}>{styles.label}</Text>
    </View>
  );
}

interface LogRowProps {
  title: string;
  subtitle: string;
  emoji?: string;
  onPress?: () => void;
  onDelete?: () => void;
}

export function LogRow({ title, subtitle, emoji, onPress, onDelete }: LogRowProps) {
  const { colors, typography, radii } = useTheme();

  return (
    <Pressable
      onPress={onPress}
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        padding: 14,
        borderRadius: radii.md,
        backgroundColor: colors.surface,
        borderWidth: 1,
        borderColor: colors.border,
        marginBottom: 10,
      }}
    >
      {emoji ? <Text style={{ fontSize: 22 }}>{emoji}</Text> : null}
      <View style={{ flex: 1 }}>
        <Text style={typography.bodySemibold}>{title}</Text>
        <Text style={typography.caption}>{subtitle}</Text>
      </View>
      {onDelete ? (
        <Pressable onPress={onDelete} hitSlop={8}>
          <Text style={{ color: colors.error, fontSize: 12 }}>Delete</Text>
        </Pressable>
      ) : null}
    </Pressable>
  );
}

interface SimpleChartProps {
  values: number[];
  labels: string[];
  unit: string;
  color?: string;
}

export function SimpleLineChart({ values, labels, unit, color }: SimpleChartProps) {
  const { colors, typography, radii } = useTheme();
  const chartColor = color ?? colors.accent;
  const max = Math.max(...values, 1);
  const min = Math.min(...values);
  const range = max - min || 1;

  return (
    <View
      style={{
        height: 160,
        borderRadius: radii.md,
        backgroundColor: colors.surfaceMuted,
        padding: 12,
        marginBottom: 16,
      }}
    >
      <View style={{ flex: 1, flexDirection: 'row', alignItems: 'flex-end', gap: 6 }}>
        {values.map((v, i) => {
          const height = 20 + ((v - min) / range) * 100;
          return (
            <View key={labels[i]} style={{ flex: 1, alignItems: 'center' }}>
              <View
                style={{
                  width: '80%',
                  height,
                  borderRadius: 4,
                  backgroundColor: chartColor,
                  marginBottom: 4,
                }}
              />
              <Text style={[typography.caption, { fontSize: 9 }]} numberOfLines={1}>
                {labels[i]}
              </Text>
            </View>
          );
        })}
      </View>
      <Text style={[typography.caption, { textAlign: 'center', marginTop: 4 }]}>{unit}</Text>
    </View>
  );
}

export function TrackingFab({ label, onPress }: { label: string; onPress: () => void }) {
  const { colors, typography, radii, shadows } = useTheme();

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        {
          position: 'absolute',
          right: 20,
          bottom: 24,
          paddingHorizontal: 18,
          paddingVertical: 14,
          borderRadius: radii.pill,
          backgroundColor: colors.cta,
          borderWidth: 1,
          borderColor: colors.accentDark,
          opacity: pressed ? 0.92 : 1,
        },
        shadows.raised,
      ]}
    >
      <Text style={typography.button}>+ {label}</Text>
    </Pressable>
  );
}

export function FilterChip({
  label,
  active,
  onPress,
}: {
  label: string;
  active: boolean;
  onPress: () => void;
}) {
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

export function CelebrateModal({
  visible,
  title,
  message,
  onClose,
}: {
  visible: boolean;
  title: string;
  message: string;
  onClose: () => void;
}) {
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

export function MetricTab({
  label,
  active,
  onPress,
}: {
  label: string;
  active: boolean;
  onPress: () => void;
}) {
  return <FilterChip label={label} active={active} onPress={onPress} />;
}

export function PercentileBand({ percentile }: { percentile: number }) {
  const { colors, typography, radii } = useTheme();
  const position = Math.min(100, Math.max(0, percentile));
  return (
    <View style={{ marginBottom: 16 }}>
      <Text style={[typography.caption, { marginBottom: 6 }]}>WHO percentile band</Text>
      <View
        style={{
          height: 12,
          borderRadius: radii.pill,
          backgroundColor: colors.surfaceMuted,
          overflow: 'hidden',
        }}
      >
        <View
          style={{
            position: 'absolute',
            left: `${Math.max(0, position - 8)}%`,
            width: '16%',
            height: '100%',
            backgroundColor: colors.success,
            opacity: 0.5,
          }}
        />
        <View
          style={{
            position: 'absolute',
            left: `${position}%`,
            width: 3,
            height: '100%',
            marginLeft: -1.5,
            backgroundColor: colors.accent,
          }}
        />
      </View>
      <Text style={[typography.caption, { marginTop: 4 }]}>~{percentile}th percentile</Text>
    </View>
  );
}

export function FeedTypeSelector({
  types,
  selected,
  onSelect,
}: {
  types: { type: FeedType; label: string; emoji: string }[];
  selected?: FeedType | null;
  onSelect: (type: FeedType) => void;
}) {
  const { colors, typography, radii } = useTheme();
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 16 }}>
      {types.map((feed) => {
        const active = selected === feed.type;
        return (
          <Pressable
            key={feed.type}
            onPress={() => onSelect(feed.type)}
            style={{
              paddingHorizontal: 14,
              paddingVertical: 10,
              borderRadius: radii.md,
              borderWidth: 1,
              borderColor: active ? colors.accent : colors.border,
              backgroundColor: active ? colors.warningSurface : colors.surface,
            }}
          >
            <Text style={typography.label}>
              {feed.emoji} {feed.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export function DurationTimer({ label, minutes }: { label: string; minutes: number }) {
  const { colors, typography, radii } = useTheme();
  return (
    <View
      style={{
        padding: 16,
        borderRadius: radii.md,
        backgroundColor: colors.warningSurface,
        borderWidth: 1,
        borderColor: colors.warning,
        marginBottom: 16,
      }}
    >
      <Text style={typography.bodySemibold}>{label}</Text>
      <Text style={[typography.h2, { marginTop: 4 }]}>{minutes} min</Text>
    </View>
  );
}

export function AmountInput({
  value,
  onChangeText,
  unit = 'ml',
}: {
  value: string;
  onChangeText: (v: string) => void;
  unit?: string;
}) {
  const { colors, typography, radii } = useTheme();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 16 }}>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        keyboardType="number-pad"
        placeholder="120"
        placeholderTextColor={colors.textMuted}
        style={[
          typography.body,
          {
            flex: 1,
            borderWidth: 1,
            borderColor: colors.border,
            borderRadius: radii.md,
            paddingHorizontal: 14,
            paddingVertical: 10,
            color: colors.text,
            backgroundColor: colors.surface,
          },
        ]}
      />
      <Text style={typography.label}>{unit}</Text>
    </View>
  );
}

export function QualitySelector({
  value,
  onChange,
}: {
  value?: SleepQuality;
  onChange: (q: SleepQuality) => void;
}) {
  const options: { id: SleepQuality; label: string }[] = [
    { id: 'poor', label: 'Poor' },
    { id: 'fair', label: 'Fair' },
    { id: 'good', label: 'Good' },
  ];
  return (
    <View style={{ flexDirection: 'row', gap: 8, marginBottom: 16 }}>
      {options.map((opt) => (
        <FilterChip key={opt.id} label={opt.label} active={value === opt.id} onPress={() => onChange(opt.id)} />
      ))}
    </View>
  );
}

export type DateRangeFilter = 'all' | '30d' | '90d';

export function DateRangeFilterTabs({
  value,
  onChange,
}: {
  value: DateRangeFilter;
  onChange: (v: DateRangeFilter) => void;
}) {
  const tabs: { id: DateRangeFilter; label: string }[] = [
    { id: 'all', label: 'All' },
    { id: '30d', label: '30 days' },
    { id: '90d', label: '90 days' },
  ];
  return (
    <View style={{ flexDirection: 'row', marginBottom: 16 }}>
      {tabs.map((tab) => (
        <FilterChip key={tab.id} label={tab.label} active={value === tab.id} onPress={() => onChange(tab.id)} />
      ))}
    </View>
  );
}

export function RoutineCard({
  routine,
  onToggle,
  onDelete,
}: {
  routine: Routine;
  onToggle: () => void;
  onDelete?: () => void;
}) {
  const { colors } = useTheme();
  return (
    <Card elevated style={{ marginBottom: 10 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <BodyText style={{ fontSize: 24 }}>{ROUTINE_TYPE_EMOJI[routine.type]}</BodyText>
        <View style={{ flex: 1 }}>
          <BodyText semibold>{routine.title}</BodyText>
          <BodyText muted>
            {routine.time} · {routine.days.join(', ')}
          </BodyText>
          {!routine.active ? (
            <BodyText muted style={{ color: colors.warning, fontSize: 12, marginTop: 4 }}>
              Inactive
            </BodyText>
          ) : null}
        </View>
        {onDelete ? (
          <Pressable onPress={onDelete} hitSlop={8}>
            <Text style={{ color: colors.error, fontSize: 12 }}>Delete</Text>
          </Pressable>
        ) : null}
      </View>
      <Pressable onPress={onToggle} style={{ marginTop: 12 }}>
        <BodyText link>{routine.active ? 'Turn off reminders' : 'Turn on reminders'}</BodyText>
      </Pressable>
    </Card>
  );
}

export function AddRoutineSheet({
  visible,
  onClose,
  onSave,
}: {
  visible: boolean;
  onClose: () => void;
  onSave: (data: { title: string; time: string; type: RoutineType }) => void;
}) {
  const { colors, typography, radii } = useTheme();
  const [title, setTitle] = useState('');
  const [time, setTime] = useState('07:00');
  const [type, setType] = useState<RoutineType>('feeding');

  const types: RoutineType[] = ['feeding', 'nap', 'bedtime', 'play'];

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
          <Text style={[typography.h3, { marginBottom: 16 }]}>Add routine</Text>
          <TextInput
            value={title}
            onChangeText={setTitle}
            placeholder="Routine name"
            placeholderTextColor={colors.textMuted}
            style={{
              borderWidth: 1,
              borderColor: colors.border,
              borderRadius: radii.md,
              padding: 12,
              marginBottom: 12,
              color: colors.text,
            }}
          />
          <TextInput
            value={time}
            onChangeText={setTime}
            placeholder="07:00"
            placeholderTextColor={colors.textMuted}
            style={{
              borderWidth: 1,
              borderColor: colors.border,
              borderRadius: radii.md,
              padding: 12,
              marginBottom: 12,
              color: colors.text,
            }}
          />
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 16 }}>
            {types.map((t) => (
              <FilterChip key={t} label={t} active={type === t} onPress={() => setType(t)} />
            ))}
          </View>
          <Button
            title="Save routine"
            fullWidth
            onPress={() => {
              if (!title.trim()) return;
              onSave({ title: title.trim(), time: time.trim() || '07:00', type });
              setTitle('');
              onClose();
            }}
          />
          <View style={{ height: 8 }} />
          <Button title="Cancel" variant="ghost" fullWidth onPress={onClose} />
        </Pressable>
      </Pressable>
    </Modal>
  );
}
