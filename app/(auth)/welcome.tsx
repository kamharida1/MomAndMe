import { View, Text, Image } from 'react-native';
import { Link } from 'expo-router';
import { ScreenContainer, Button, Heading, BodyText } from '@/shared/components/ui';
import { useTheme } from '@/core/hooks/useTheme';
import { APP_NAME } from '@/core/config';

export default function WelcomeScreen() {
  const { colors } = useTheme();

  return (
    <ScreenContainer className="justify-between pb-12">
      <View className="flex-1 justify-center items-center pt-16">
        <View
          className="w-24 h-24 rounded-full items-center justify-center mb-8"
          style={{ backgroundColor: colors.brandLight }}
          accessibilityLabel="Mama and Me app logo"
        >
          <Text className="text-4xl">🤱</Text>
        </View>
        <Heading className="text-center text-3xl mb-3">{APP_NAME}</Heading>
        <BodyText className="text-center px-4 text-lg" muted>
          Your companion from childbirth through every milestone — for you and your little one.
        </BodyText>
      </View>

      <View className="gap-3">
        <Link href="/(auth)/sign-up" asChild>
          <Button title="Get Started" fullWidth accessibilityHint="Create a new account" />
        </Link>
        <Link href="/(auth)/sign-in" asChild>
          <Button title="I already have an account" variant="outline" fullWidth />
        </Link>
      </View>
    </ScreenContainer>
  );
}
