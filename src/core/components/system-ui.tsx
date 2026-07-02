import { useEffect, useRef, useState } from 'react';
import { Modal, Pressable, Text, View } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@/core/hooks/useTheme';
import { Button, Card } from '@/shared/components/ui';
import type { Child } from '@/core/types/database';
import { isDemoChild } from '@/features/children/data/demo-children';
import { ProfileAvatar } from '@/features/settings/components/settings-components';

interface ChildSwitcherModalProps {
  visible: boolean;
  onClose: () => void;
  children: Child[];
  activeChildId: string | null;
  onSelect: (id: string) => void;
}

function ChildRow({
  child,
  active,
  onPress,
}: {
  child: Child;
  active: boolean;
  onPress: () => void;
}) {
  const { colors, typography, radii } = useTheme();
  return (
    <Pressable onPress={onPress}>
      <Card
        elevated
        style={{
          marginBottom: 10,
          borderWidth: active ? 2 : 1,
          borderColor: active ? colors.accent : colors.border,
        }}
      >
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <ProfileAvatar name={child.name} uri={child.avatar_url ?? null} size={44} />
          <View style={{ flex: 1 }}>
            <Text style={typography.bodySemibold}>{child.name}</Text>
            <Text style={[typography.caption, { color: colors.textMuted }]}>
              {active ? 'Active profile' : 'Tap to switch'}
              {isDemoChild(child.id) ? ' · Demo' : ''}
            </Text>
          </View>
          {active ? (
            <View
              style={{
                paddingHorizontal: 8,
                paddingVertical: 4,
                borderRadius: radii.pill,
                backgroundColor: colors.warningSurface,
              }}
            >
              <Text style={[typography.caption, { color: colors.warning }]}>Active</Text>
            </View>
          ) : null}
        </View>
      </Card>
    </Pressable>
  );
}

export function ChildSwitcherModal({
  visible,
  onClose,
  children,
  activeChildId,
  onSelect,
}: ChildSwitcherModalProps) {
  const { colors, typography } = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <Pressable style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.45)', justifyContent: 'flex-end' }} onPress={onClose}>
        <Pressable
          onPress={(e) => e.stopPropagation()}
          style={{
            backgroundColor: colors.background,
            borderTopLeftRadius: 16,
            borderTopRightRadius: 16,
            paddingHorizontal: 20,
            paddingTop: 20,
            paddingBottom: insets.bottom + 20,
            maxHeight: '70%',
          }}
        >
          <Text style={[typography.h3, { marginBottom: 4 }]}>Switch child</Text>
          <Text style={[typography.caption, { marginBottom: 16, color: colors.textMuted }]}>
            Choose which child profile to view across the app.
          </Text>

          {children.map((child) => (
            <ChildRow
              key={child.id}
              child={child}
              active={child.id === activeChildId}
              onPress={() => {
                onSelect(child.id);
                onClose();
              }}
            />
          ))}

          <Button
            title="+ Add child"
            variant="outline"
            fullWidth
            onPress={() => {
              onClose();
              router.push('/(onboarding)/add-child' as never);
            }}
          />
          <Button title="Cancel" variant="ghost" fullWidth onPress={onClose} />
        </Pressable>
      </Pressable>
    </Modal>
  );
}

/** Global connectivity banner with reconnected toast. */
export function GlobalOfflineBanner() {
  const { colors, typography, radii } = useTheme();
  const insets = useSafeAreaInsets();
  const [isOnline, setIsOnline] = useState(true);
  const [showReconnected, setShowReconnected] = useState(false);
  const wasOffline = useRef(false);
  const reconnectTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    let mounted = true;
    const setup = async () => {
      const NetInfo = await import('@react-native-community/netinfo');
      const unsubscribe = NetInfo.default.addEventListener((state) => {
        if (!mounted) return;
        const online = state.isConnected === true && state.isInternetReachable !== false;
        if (wasOffline.current && online) {
          if (reconnectTimerRef.current) clearTimeout(reconnectTimerRef.current);
          setShowReconnected(true);
          reconnectTimerRef.current = setTimeout(() => setShowReconnected(false), 3000);
        }
        wasOffline.current = !online;
        setIsOnline(online);
      });
      return unsubscribe;
    };
    const unsubPromise = setup();
    return () => {
      mounted = false;
      if (reconnectTimerRef.current) clearTimeout(reconnectTimerRef.current);
      void unsubPromise.then((u) => u?.());
    };
  }, []);

  if (isOnline && !showReconnected) return null;

  const message = showReconnected ? "You're back online" : "You're offline — changes save locally";
  const bg = showReconnected ? colors.successSurface : colors.warningSurface;
  const border = showReconnected ? colors.success : colors.warning;
  const textColor = showReconnected ? colors.success : colors.warning;

  return (
    <View
      pointerEvents="none"
      style={{
        position: 'absolute',
        top: insets.top + 4,
        left: 12,
        right: 12,
        zIndex: 9999,
        padding: 10,
        borderRadius: radii.md,
        backgroundColor: bg,
        borderWidth: 1,
        borderColor: border,
      }}
    >
      <Text style={[typography.caption, { color: textColor, textAlign: 'center', fontWeight: '600' }]}>
        {message}
      </Text>
    </View>
  );
}
