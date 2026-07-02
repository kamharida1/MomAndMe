import { ScrollView, Share, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import {
  AnimatedScreen,
  AnimatedScreenBody,
  AppHeader,
  BodyText,
  Button,
  Card,
  ErrorState,
} from '@/shared/components/ui';
import { useTheme } from '@/core/hooks/useTheme';
import { NUTRITION_GUIDES } from '@/features/nutrition/data/nutrition-guides';
import { useNutritionStore } from '@/features/nutrition/stores/nutrition-store';
import { useNetworkStatus } from '@/core/hooks/useNetworkStatus';
import { OfflineBanner } from '@/features/dashboard/components/dashboard-components';
import { FoodChip, MetaBadges } from '@/features/health/components/health-components';

export default function NutritionGuideDetailScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { colors } = useTheme();
  const { isOffline } = useNetworkStatus();
  const { isBookmarked, toggleBookmark } = useNutritionStore();

  const guide = NUTRITION_GUIDES.find((g) => g.id === id);

  if (!guide) {
    return (
      <AnimatedScreen ambient={false}>
        <AppHeader title="Guide" showBack />
        <ErrorState title="Not found" message="This guide could not be loaded." />
      </AnimatedScreen>
    );
  }

  const bookmarked = isBookmarked(guide.id);

  const share = () => {
    void Share.share({
      message: `Check out "${guide.title}" on Mama & Me — nutrition guidance for ${guide.lifeStage}.`,
    });
  };

  return (
    <AnimatedScreen ambient={false}>
      <AppHeader title={guide.title} showBack />
      <ScrollView style={{ backgroundColor: colors.background }}>
        <AnimatedScreenBody className="pt-4 pb-8">
          {isOffline ? (
            <OfflineBanner message="Viewing cached guide — some links may be unavailable offline." />
          ) : null}

          <MetaBadges items={[guide.lifeStage, `${guide.foods.length} foods`, bookmarked ? 'Bookmarked' : 'Guide']} />

          <BodyText className="mb-4">{guide.description}</BodyText>

          <BodyText semibold style={{ marginBottom: 8 }}>Recommended foods</BodyText>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginBottom: 16 }}>
            {guide.foods.map((food) => (
              <FoodChip key={food} label={food} />
            ))}
          </View>

          {guide.avoid?.length ? (
            <>
              <BodyText semibold style={{ marginBottom: 8 }}>Foods to limit</BodyText>
              {guide.avoid.map((item) => (
                <Card key={item} muted style={{ marginBottom: 8 }}>
                  <BodyText muted>{item}</BodyText>
                </Card>
              ))}
            </>
          ) : null}

          <BodyText semibold style={{ marginBottom: 8, marginTop: 8 }}>Tips</BodyText>
          {guide.tips.map((tip, index) => (
            <Card key={`${guide.id}-tip-${index}`} elevated style={{ marginBottom: 8 }}>
              <BodyText>{tip}</BodyText>
            </Card>
          ))}

          <View className="mt-6 gap-3">
            <Button
              title={bookmarked ? 'Remove bookmark' : 'Bookmark guide'}
              variant="outline"
              fullWidth
              onPress={() => toggleBookmark(guide.id)}
            />
            <Button
              title="Generate meal plan from guide"
              fullWidth
              onPress={() => router.push('/(app)/nutrition/meal-plan' as never)}
            />
            <Button title="Share guide" variant="outline" fullWidth onPress={share} />
          </View>
        </AnimatedScreenBody>
      </ScrollView>
    </AnimatedScreen>
  );
}
