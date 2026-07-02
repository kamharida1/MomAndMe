import { useState } from 'react';
import { View } from 'react-native';
import { router } from 'expo-router';
import {
  AnimatedScreen,
  AnimatedScreenBody,
  BodyText,
  Button,
  Heading,
  LoadingSkeleton,
} from '@/shared/components/ui';
import { APP_NAME, env } from '@/core/config';

export default function MaintenanceScreen() {
  const [checking, setChecking] = useState(false);

  const retry = () => {
    setChecking(true);
    setTimeout(() => {
      setChecking(false);
      if (!env.maintenanceMode) {
        router.replace('/');
      }
    }, 1000);
  };

  if (checking) {
    return (
      <AnimatedScreen ambient={false}>
        <LoadingSkeleton message="Checking status…" />
      </AnimatedScreen>
    );
  }

  return (
    <AnimatedScreen ambient={false}>
      <AnimatedScreenBody className="justify-center py-12">
        <View style={{ alignItems: 'center', marginBottom: 24 }}>
          <BodyText style={{ fontSize: 48, marginBottom: 16 }}>🛠️</BodyText>
          <Heading className="text-center text-2xl mb-3">We'll be right back</Heading>
          <BodyText muted className="text-center px-4">
            {APP_NAME} is undergoing scheduled maintenance. Please try again in a few minutes.
          </BodyText>
        </View>
        <Button title="Retry" fullWidth onPress={retry} />
      </AnimatedScreenBody>
    </AnimatedScreen>
  );
}
