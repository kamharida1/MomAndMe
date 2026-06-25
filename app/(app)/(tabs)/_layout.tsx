import { Tabs } from 'expo-router';
import { useTheme } from '@/core/hooks/useTheme';
import { Text } from 'react-native';

function TabIcon({ name, focused }: { name: string; focused: boolean }) {
  const icons: Record<string, string> = {
    index: '🏠',
    child: '👶',
    health: '💗',
    coach: '✨',
    community: '👥',
  };
  return <Text style={{ fontSize: focused ? 22 : 20, opacity: focused ? 1 : 0.6 }} accessibilityElementsHidden>{icons[name]}</Text>;
}

export default function TabLayout() {
  const { colors } = useTheme();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.brand,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopColor: colors.border,
          paddingTop: 4,
          height: 88,
        },
        tabBarLabelStyle: { fontSize: 11, fontWeight: '600' },
      }}
    >
      <Tabs.Screen name="index" options={{ title: 'Home', tabBarIcon: ({ focused }) => <TabIcon name="index" focused={focused} /> }} />
      <Tabs.Screen name="child" options={{ title: 'Baby', tabBarIcon: ({ focused }) => <TabIcon name="child" focused={focused} /> }} />
      <Tabs.Screen name="health" options={{ title: 'My Health', tabBarIcon: ({ focused }) => <TabIcon name="health" focused={focused} /> }} />
      <Tabs.Screen name="coach" options={{ title: 'Coach', tabBarIcon: ({ focused }) => <TabIcon name="coach" focused={focused} /> }} />
      <Tabs.Screen name="community" options={{ title: 'Community', tabBarIcon: ({ focused }) => <TabIcon name="community" focused={focused} /> }} />
    </Tabs>
  );
}
