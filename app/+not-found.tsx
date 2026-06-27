import { Link, Stack } from 'expo-router';
import { Text } from 'react-native';
import { AnimatedScreen, AnimatedScreenBody, MotionView } from '@/shared/components/ui';
import { useTheme } from '@/core/hooks/useTheme';

export default function NotFoundScreen() {
  const { colors } = useTheme();

  return (
    <>
      <Stack.Screen options={{ title: 'Oops!' }} />
      <AnimatedScreen>
        <AnimatedScreenBody className="flex-1 items-center justify-center">
          <MotionView delay={0} variant="zoomIn">
            <Text style={{ fontSize: 20, fontWeight: 'bold', color: colors.text }}>This screen doesn't exist.</Text>
          </MotionView>
          <MotionView delay={150}>
            <Link href="/" style={{ marginTop: 15, paddingVertical: 15 }}>
              <Text style={{ fontSize: 14, color: colors.brand }}>Go to home screen!</Text>
            </Link>
          </MotionView>
        </AnimatedScreenBody>
      </AnimatedScreen>
    </>
  );
}
