import { ScrollView, View } from 'react-native';
import {
  AnimatedScreen,
  AnimatedScreenBody,
  Heading,
  BodyText,
  Card,
  MotionView,
  STAGGER_MS,
} from '@/shared/components/ui';
import { useTheme } from '@/core/hooks/useTheme';

const CATEGORIES = [
  { id: 'newborn', label: 'Newborn', emoji: '🍼' },
  { id: 'health', label: 'Health', emoji: '💗' },
  { id: 'nutrition', label: 'Nutrition', emoji: '🥗' },
  { id: 'mental_health', label: 'Wellbeing', emoji: '🧘' },
];

const SAMPLE_POSTS = [
  { id: '1', author: 'Sarah M.', content: 'First week home and feeling overwhelmed. Any tips for establishing a routine with a newborn?', category: 'newborn', likes: 24 },
  { id: '2', author: 'Anonymous', content: 'Started solids at 6 months — baby loves avocado! What were your first foods?', category: 'nutrition', likes: 18 },
  { id: '3', author: 'Jess K.', content: 'Pelvic floor physio changed my postpartum recovery. Highly recommend seeing one!', category: 'health', likes: 42 },
];

export default function CommunityScreen() {
  const { colors } = useTheme();

  return (
    <AnimatedScreen>
      <ScrollView>
        <AnimatedScreenBody>
          <MotionView delay={0} variant="fadeDown" className="pt-4">
            <Heading className="mb-1">Community</Heading>
            <BodyText muted className="mb-4">Connect with moms on the same journey</BodyText>
          </MotionView>

          <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mb-6">
            {CATEGORIES.map((cat, index) => (
              <Card key={cat.id} className="mr-3 px-4 py-2" enterDelay={100 + index * STAGGER_MS}>
                <BodyText>{cat.emoji} {cat.label}</BodyText>
              </Card>
            ))}
          </ScrollView>

          {SAMPLE_POSTS.map((post, index) => (
            <Card key={post.id} className="mb-3" enterDelay={380 + index * STAGGER_MS}>
              <BodyText className="font-semibold text-sm mb-2" style={{ color: colors.brand }}>{post.author}</BodyText>
              <BodyText style={{ color: colors.text }}>{post.content}</BodyText>
              <View className="flex-row mt-3 gap-4">
                <BodyText muted className="text-sm">❤️ {post.likes}</BodyText>
                <BodyText muted className="text-sm">💬 Reply</BodyText>
              </View>
            </Card>
          ))}
        </AnimatedScreenBody>
      </ScrollView>
    </AnimatedScreen>
  );
}
