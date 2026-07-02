import { Linking, Platform, View } from 'react-native';
import { router } from 'expo-router';
import {
  AnimatedScreen,
  AnimatedScreenBody,
  BodyText,
  Button,
  Heading,
} from '@/shared/components/ui';
import { APP_NAME } from '@/core/config';
import { useAppGate } from '@/core/hooks/useAppGate';

export default function ForceUpdateScreen() {
  const { currentVersion } = useAppGate();

  const openStore = () => {
    const url =
      Platform.OS === 'ios'
        ? 'https://apps.apple.com/app/id0000000000'
        : 'https://play.google.com/store/apps/details?id=com.mamaandme.app';
    void Linking.openURL(url);
  };

  return (
    <AnimatedScreen ambient={false}>
      <AnimatedScreenBody className="justify-center py-12">
        <View style={{ alignItems: 'center', marginBottom: 24 }}>
          <Heading className="text-center text-2xl mb-3">Update required</Heading>
          <BodyText muted className="text-center px-4">
            A new version of {APP_NAME} is available. Please update to continue using the app.
          </BodyText>
          <BodyText muted className="text-center mt-2">
            Current version: {currentVersion}
          </BodyText>
        </View>
        <Button title="Update in App Store" fullWidth onPress={openStore} />
        <View style={{ marginTop: 12 }}>
          <Button title="Not now" variant="ghost" fullWidth onPress={() => router.back()} />
        </View>
      </AnimatedScreenBody>
    </AnimatedScreen>
  );
}
