import { useRef } from 'react';
import { Animated, PanResponder, Pressable, Text, View, type ViewStyle } from 'react-native';
import { useTheme } from '@/core/hooks/useTheme';

const ACTION_WIDTH = 76;

export interface SwipeAction {
  label: string;
  color: string;
  backgroundColor: string;
  onPress: () => void;
}

interface SwipeActionsProps {
  children: React.ReactNode;
  actions: SwipeAction[];
  style?: ViewStyle;
}

/** Horizontal swipe-to-reveal actions (mark read, delete, archive). */
export function SwipeActions({ children, actions, style }: SwipeActionsProps) {
  const { typography } = useTheme();
  const translateX = useRef(new Animated.Value(0)).current;
  const openOffset = -ACTION_WIDTH * actions.length;

  const panResponder = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_, g) => Math.abs(g.dx) > 8 && Math.abs(g.dx) > Math.abs(g.dy),
      onPanResponderMove: (_, g) => {
        const next = Math.min(0, Math.max(openOffset, g.dx));
        translateX.setValue(next);
      },
      onPanResponderRelease: (_, g) => {
        const shouldOpen = g.dx < -40 || (translateX as Animated.Value & { _value?: number })._value! < openOffset / 2;
        Animated.spring(translateX, {
          toValue: shouldOpen ? openOffset : 0,
          useNativeDriver: true,
          bounciness: 6,
        }).start();
      },
    })
  ).current;

  const close = () => {
    Animated.spring(translateX, { toValue: 0, useNativeDriver: true }).start();
  };

  return (
    <View style={[{ marginBottom: 10, overflow: 'hidden' }, style]}>
      <View
        style={{
          position: 'absolute',
          right: 0,
          top: 0,
          bottom: 0,
          flexDirection: 'row',
        }}
      >
        {actions.map((action) => (
          <Pressable
            key={action.label}
            accessibilityRole="button"
            accessibilityLabel={action.label}
            onPress={() => {
              close();
              action.onPress();
            }}
            style={{
              width: ACTION_WIDTH,
              minHeight: 48,
              justifyContent: 'center',
              alignItems: 'center',
              backgroundColor: action.backgroundColor,
            }}
          >
            <Text style={[typography.caption, { color: action.color, fontWeight: '600' }]}>{action.label}</Text>
          </Pressable>
        ))}
      </View>
      <Animated.View style={{ transform: [{ translateX }] }} {...panResponder.panHandlers}>
        {children}
      </Animated.View>
    </View>
  );
}
