import { Link, Stack } from 'expo-router';
import { View } from 'react-native';
import {
  AnimatedScreen,
  AnimatedScreenBody,
  BodyText,
  Button,
  Heading,
  MotionView,
} from '@/shared/components/ui';

export default function NotFoundScreen() {
  return (
    <>
      <Stack.Screen options={{ title: 'Not found' }} />
      <AnimatedScreen ambient={false}>
        <AnimatedScreenBody className="flex-1 items-center justify-center px-6 pb-12">
          <MotionView delay={0} variant="zoomIn">
            <BodyText style={{ fontSize: 56, textAlign: 'center', marginBottom: 16 }}>🗺️</BodyText>
          </MotionView>
          <MotionView delay={100} variant="fadeIn">
            <Heading className="text-center text-2xl mb-2">Page not found</Heading>
            <BodyText muted className="text-center mb-8">
              This link doesn&apos;t match any screen in Mama & Me. It may have moved or the URL is incorrect.
            </BodyText>
          </MotionView>
          <MotionView delay={200} variant="fadeIn">
            <View style={{ width: '100%' }}>
              <Link href="/" asChild>
                <Button title="Go to Home" fullWidth />
              </Link>
              <View style={{ marginTop: 12 }}>
                <Link href="/(auth)/welcome" asChild>
                  <Button title="Back to Welcome" variant="outline" fullWidth />
                </Link>
              </View>
            </View>
          </MotionView>
        </AnimatedScreenBody>
      </AnimatedScreen>
    </>
  );
}
