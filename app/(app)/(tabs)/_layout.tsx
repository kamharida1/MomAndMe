import { Tabs } from 'expo-router';
import { Text, Platform } from 'react-native';
import { useTheme } from '@/core/hooks/useTheme';

function TabIcon({ name, focused }: { name: string; focused: boolean }) {
  const icons: Record<string, string> = {
    index: '🏠',
    child: '👶',
    health: '💗',
    coach: '✨',
    community: '👥',
  };
  return (
    <Text
      style={{ fontSize: focused ? 22 : 20, opacity: focused ? 1 : 0.75 }}
      accessibilityElementsHidden
    >
      {icons[name]}
    </Text>
  );
}

export default function TabLayout() {
  const { colors, typography } = useTheme();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.accent,
        tabBarInactiveTintColor: colors.textSecondary,
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopColor: colors.border,
          borderTopWidth: 1,
          paddingTop: 6,
          paddingBottom: Platform.OS === 'ios' ? 20 : 8,
          height: Platform.OS === 'ios' ? 88 : 64,
          elevation: 8,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: -2 },
          shadowOpacity: 0.08,
          shadowRadius: 4,
        },
        tabBarLabelStyle: {
          ...typography.tabLabel,
          marginTop: 2,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
          tabBarAccessibilityLabel: 'Home tab',
          tabBarIcon: ({ focused }) => <TabIcon name="index" focused={focused} />,
        }}
      />
      <Tabs.Screen
        name="child"
        options={{
          title: 'Baby',
          tabBarAccessibilityLabel: 'Baby tab',
          tabBarIcon: ({ focused }) => <TabIcon name="child" focused={focused} />,
        }}
      />
      <Tabs.Screen
        name="health"
        options={{
          title: 'Health',
          tabBarAccessibilityLabel: 'Health tab',
          tabBarIcon: ({ focused }) => <TabIcon name="health" focused={focused} />,
        }}
      />
      <Tabs.Screen
        name="coach"
        options={{
          title: 'Coach',
          tabBarAccessibilityLabel: 'Coach tab',
          tabBarIcon: ({ focused }) => <TabIcon name="coach" focused={focused} />,
        }}
      />
      <Tabs.Screen
        name="community"
        options={{
          title: 'Community',
          tabBarAccessibilityLabel: 'Community tab',
          tabBarIcon: ({ focused }) => <TabIcon name="community" focused={focused} />,
        }}
      />
    </Tabs>
  );
}
