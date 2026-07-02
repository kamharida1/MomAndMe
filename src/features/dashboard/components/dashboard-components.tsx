import { useEffect, useState } from 'react';
import { Modal, Pressable, Text, View, type ViewStyle } from 'react-native';
import { useTheme } from '@/core/hooks/useTheme';
import { Card, BodyText, Button } from '@/shared/components/ui';
import type { Child } from '@/core/types/database';
import type { DailyTip } from '@/features/guidance/data/daily-tips';
import type { AppNotification } from '@/features/dashboard/data/mock-notifications';
import { NOTIFICATION_CATEGORY_EMOJI } from '@/features/dashboard/data/mock-notifications';
import type { DailyTask } from '@/features/dashboard/data/mock-daily-tasks';

interface ChildSwitcherProps {
  childList: Child[];
  activeChildId: string | null;
  onSelect: (id: string) => void;
  onAddChild?: () => void;
}

export function ChildSwitcher({ childList, activeChildId, onSelect, onAddChild }: ChildSwitcherProps) {
  const { colors, typography, radii, shadows } = useTheme();

  if (childList.length === 0) return null;

  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 16 }}>
      {childList.map((child) => {
        const active = child.id === activeChildId;
        return (
          <Pressable
            key={child.id}
            onPress={() => onSelect(child.id)}
            accessibilityRole="button"
            accessibilityState={{ selected: active }}
            style={[
              {
                paddingHorizontal: 14,
                paddingVertical: 8,
                borderRadius: radii.pill,
                borderWidth: 1,
                borderColor: active ? colors.accent : colors.borderStrong,
                backgroundColor: active ? colors.warningSurface : colors.surface,
              },
              shadows.card,
            ]}
          >
            <Text style={[typography.label, { color: active ? colors.accentDark : colors.text }]}>
              👶 {child.name}
            </Text>
          </Pressable>
        );
      })}
      {onAddChild ? (
        <Pressable
          onPress={onAddChild}
          accessibilityRole="button"
          style={{
            paddingHorizontal: 14,
            paddingVertical: 8,
            borderRadius: radii.pill,
            borderWidth: 1,
            borderStyle: 'dashed',
            borderColor: colors.borderStrong,
            backgroundColor: colors.surfaceMuted,
          }}
        >
          <Text style={[typography.label, { color: colors.link }]}>+ Add child</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

interface TipCardProps {
  tip: DailyTip;
  isPremium: boolean;
  isGated: boolean;
  onUpgrade?: () => void;
}

export function TipCard({ tip, isPremium, isGated, onUpgrade }: TipCardProps) {
  const { colors, typography, radii } = useTheme();
  const locked = isGated && !isPremium;

  return (
    <Card
      elevated
      style={{ borderLeftWidth: 4, borderLeftColor: colors.accent, marginBottom: 16 }}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 8 }}>
        <Text style={{ fontSize: 18 }}>💡</Text>
        <Text style={[typography.bodySemibold, { color: colors.accent, flex: 1 }]}>
          Today&apos;s tip
        </Text>
        {locked ? (
          <View
            style={{
              paddingHorizontal: 8,
              paddingVertical: 3,
              borderRadius: radii.sm,
              backgroundColor: colors.accent,
            }}
          >
            <Text style={[typography.tabLabel, { color: '#FFFFFF' }]}>PRIME</Text>
          </View>
        ) : null}
      </View>
      <Text style={[typography.bodySemibold, { marginBottom: 6 }]}>{tip.title}</Text>
      <Text style={typography.caption}>
        {locked ? 'Unlock Premium for personalized coaching tips like this one.' : tip.body}
      </Text>
      {locked && onUpgrade ? (
        <View style={{ marginTop: 12 }}>
          <Button title="Unlock tip" size="sm" onPress={onUpgrade} />
        </View>
      ) : null}
    </Card>
  );
}

interface StatCardProps {
  emoji: string;
  label: string;
  value: string;
  style?: ViewStyle;
}

export function StatCard({ emoji, label, value, style }: StatCardProps) {
  const { typography } = useTheme();

  return (
    <Card elevated style={[{ flex: 1 }, style]}>
      <Text style={{ fontSize: 28, marginBottom: 8 }}>{emoji}</Text>
      <Text style={typography.label}>{label}</Text>
      <Text style={[typography.bodySemibold, { marginTop: 2, textTransform: 'capitalize' }]}>
        {value}
      </Text>
    </Card>
  );
}

interface PremiumBannerProps {
  onUpgrade: () => void;
}

export function PremiumBanner({ onUpgrade }: PremiumBannerProps) {
  const { typography } = useTheme();

  return (
    <Card muted elevated style={{ marginBottom: 32 }}>
      <Text style={[typography.h3, { marginBottom: 6 }]}>Unlock Premium</Text>
      <Text style={[typography.caption, { marginBottom: 14 }]}>
        AI coach, advanced challenges, and personalized meal plans
      </Text>
      <Button title="Try Premium — free trial" size="sm" onPress={onUpgrade} />
    </Card>
  );
}

interface OfflineBannerProps {
  message: string;
}

export function OfflineBanner({ message }: OfflineBannerProps) {
  const { colors, typography, radii } = useTheme();

  return (
    <View
      style={{
        padding: 10,
        borderRadius: radii.md,
        backgroundColor: colors.warningSurface,
        borderWidth: 1,
        borderColor: colors.warning,
        marginBottom: 12,
      }}
    >
      <Text style={[typography.caption, { color: colors.warning }]}>{message}</Text>
    </View>
  );
}

interface HeaderActionsProps {
  unreadCount: number;
  onNotifications: () => void;
  onSettings: () => void;
}

export function HeaderActions({ unreadCount, onNotifications, onSettings }: HeaderActionsProps) {
  const { colors, typography, radii } = useTheme();

  return (
    <View style={{ flexDirection: 'row', gap: 10, marginBottom: 12 }}>
      <Pressable
        onPress={onNotifications}
        accessibilityRole="button"
        accessibilityLabel="Notifications"
        style={{
          flex: 1,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 8,
          paddingVertical: 10,
          borderRadius: radii.md,
          backgroundColor: colors.surface,
          borderWidth: 1,
          borderColor: colors.border,
        }}
      >
        <Text style={{ fontSize: 18 }}>🔔</Text>
        <Text style={typography.label}>Notifications</Text>
        {unreadCount > 0 ? (
          <View
            style={{
              minWidth: 20,
              height: 20,
              borderRadius: 10,
              backgroundColor: colors.error,
              alignItems: 'center',
              justifyContent: 'center',
              paddingHorizontal: 4,
            }}
          >
            <Text style={{ color: '#FFF', fontSize: 11, fontWeight: '700' }}>{unreadCount}</Text>
          </View>
        ) : null}
      </Pressable>
      <Pressable
        onPress={onSettings}
        accessibilityRole="button"
        accessibilityLabel="Settings"
        style={{
          paddingHorizontal: 16,
          paddingVertical: 10,
          borderRadius: radii.md,
          backgroundColor: colors.surface,
          borderWidth: 1,
          borderColor: colors.border,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Text style={{ fontSize: 18 }}>⚙️</Text>
      </Pressable>
    </View>
  );
}

interface NotificationRowProps {
  notification: AppNotification;
  onPress: () => void;
}

export function NotificationRow({ notification, onPress }: NotificationRowProps) {
  const { colors, typography, radii } = useTheme();
  const emoji = NOTIFICATION_CATEGORY_EMOJI[notification.category];

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => ({
        opacity: pressed ? 0.92 : 1,
        flexDirection: 'row',
        gap: 12,
        padding: 14,
        borderRadius: radii.md,
        backgroundColor: colors.surface,
        borderWidth: 1,
        borderColor: colors.border,
        marginBottom: 10,
      })}
    >
      <Text style={{ fontSize: 24 }}>{emoji}</Text>
      <View style={{ flex: 1 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
          {!notification.read ? (
            <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: colors.accent }} />
          ) : null}
          <Text style={[typography.bodySemibold, { flex: 1 }]} numberOfLines={1}>
            {notification.title}
          </Text>
        </View>
        <Text style={[typography.caption, { marginTop: 4 }]} numberOfLines={2}>
          {notification.body}
        </Text>
      </View>
    </Pressable>
  );
}

interface ProgressRingProps {
  progress: number;
  size?: number;
}

export function ProgressRing({ progress, size = 72 }: ProgressRingProps) {
  const { colors, typography } = useTheme();
  const pct = Math.round(Math.min(1, Math.max(0, progress)) * 100);
  const ringColor = (threshold: number) => (progress >= threshold ? colors.accent : colors.surfaceMuted);

  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <View
        style={{
          position: 'absolute',
          width: size,
          height: size,
          borderRadius: size / 2,
          borderWidth: 8,
          borderColor: colors.surfaceMuted,
          borderTopColor: ringColor(0.25),
          borderRightColor: ringColor(0.5),
          borderBottomColor: ringColor(0.75),
          borderLeftColor: ringColor(1),
          transform: [{ rotate: '-45deg' }],
        }}
      />
      <Text style={typography.label}>{pct}%</Text>
    </View>
  );
}

interface TaskRowProps {
  task: DailyTask;
  onToggle: () => void;
  onSnooze: () => void;
  onSkip: () => void;
}

export function TaskRow({ task, onToggle, onSnooze, onSkip }: TaskRowProps) {
  const { colors, typography, radii } = useTheme();

  return (
    <View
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
        opacity: task.completed ? 0.65 : 1,
      }}
    >
      <Pressable
        onPress={onToggle}
        accessibilityRole="checkbox"
        accessibilityState={{ checked: task.completed }}
        style={{
          width: 24,
          height: 24,
          borderRadius: 6,
          borderWidth: 2,
          borderColor: task.completed ? colors.success : colors.borderStrong,
          backgroundColor: task.completed ? colors.success : colors.surface,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {task.completed ? <Text style={{ color: '#FFF', fontSize: 12 }}>✓</Text> : null}
      </Pressable>
      <Text style={{ fontSize: 22 }}>{task.emoji}</Text>
      <View style={{ flex: 1 }}>
        <Text
          style={[
            typography.bodySemibold,
            task.completed ? { textDecorationLine: 'line-through', color: colors.textMuted } : null,
          ]}
        >
          {task.title}
        </Text>
        {task.scheduledTime ? (
          <Text style={typography.caption}>{task.scheduledTime}</Text>
        ) : null}
      </View>
      {!task.completed ? (
        <View style={{ gap: 6 }}>
          <Pressable onPress={onSnooze} hitSlop={6}>
            <Text style={[typography.caption, { color: colors.link }]}>Snooze</Text>
          </Pressable>
          <Pressable onPress={onSkip} hitSlop={6}>
            <Text style={[typography.caption, { color: colors.textMuted }]}>Skip</Text>
          </Pressable>
        </View>
      ) : null}
    </View>
  );
}

interface SnoozeSheetProps {
  visible: boolean;
  onClose: () => void;
  onSnooze: (hours: number) => void;
}

export function SnoozeSheet({ visible, onClose, onSnooze }: SnoozeSheetProps) {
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
          <Text style={[typography.h3, { marginBottom: 16 }]}>Snooze task</Text>
          <Button title="Later today (2 hours)" fullWidth onPress={() => onSnooze(2)} />
          <View style={{ height: 10 }} />
          <Button title="Tomorrow morning" variant="secondary" fullWidth onPress={() => onSnooze(12)} />
          <View style={{ height: 10 }} />
          <Button title="Cancel" variant="ghost" fullWidth onPress={onClose} />
        </Pressable>
      </Pressable>
    </Modal>
  );
}

interface FabProps {
  onPress: () => void;
  label?: string;
}

export function Fab({ onPress, label = 'Add' }: FabProps) {
  const { colors, typography, radii, shadows } = useTheme();

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={({ pressed }) => [
        {
          position: 'absolute',
          right: 20,
          bottom: 24,
          flexDirection: 'row',
          alignItems: 'center',
          gap: 8,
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
      <Text style={{ fontSize: 20 }}>+</Text>
      <Text style={typography.button}>{label}</Text>
    </Pressable>
  );
}

export function HomeDashboardSkeleton() {
  const { colors, radii } = useTheme();

  const block = (height: number, width: number | `${number}%` = '100%') => (
    <View
      style={{
        height,
        width,
        borderRadius: radii.md,
        backgroundColor: colors.surfaceMuted,
        marginBottom: 12,
      }}
    />
  );

  return (
    <View>
      {block(40, '60%')}
      {block(120)}
      <View style={{ flexDirection: 'row', gap: 10 }}>
        {block(100, '48%')}
        {block(100, '48%')}
      </View>
      {block(200)}
    </View>
  );
}
