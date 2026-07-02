import { useState } from 'react';
import { Alert, ScrollView, Share, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import {
  AnimatedScreen,
  AnimatedScreenBody,
  AppHeader,
  BodyText,
  Button,
  Card,
  ErrorState,
  Heading,
  TextField,
} from '@/shared/components/ui';
import { DateField } from '@/shared/components/ui/form';
import { useTheme } from '@/core/hooks/useTheme';
import { useActiveChild } from '@/features/child/hooks/useActiveChild';
import { MILESTONES } from '@/features/guidance/data/milestones';
import { useMilestoneStore } from '@/features/milestones/stores/milestone-store';
import { MILESTONE_CATEGORY_LABELS } from '@/features/milestones/stores/milestone-store';
import { PhotoGallery } from '@/features/milestones/components/milestone-components';
import { format } from 'date-fns';

const TIPS: Record<string, string[]> = {
  motor: ['Practice during awake, alert periods.', 'Use a firm surface for tummy time.'],
  language: ['Talk and read aloud every day.', 'Repeat sounds back to encourage babbling.'],
  social: ['Make eye contact during feeds.', 'Respond warmly to smiles.'],
  cognitive: ['Offer simple puzzles and stacking toys.', 'Name colors and shapes during play.'],
  feeding: ['Let baby explore textures at their pace.', 'Model eating together at the table.'],
};

export default function MilestoneDetailScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { colors } = useTheme();
  const activeChild = useActiveChild();
  const { getStatus, getPhotos, addPhoto, removePhoto, markAchieved, markSkipped, resetPending } = useMilestoneStore();
  const [achievedDate, setAchievedDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [note, setNote] = useState('');

  const milestone = MILESTONES.find((m) => m.id === id);

  if (!milestone || !activeChild) {
    return (
      <AnimatedScreen ambient={false}>
        <AppHeader title="Milestone" showBack />
        <ErrorState title="Not found" message="This milestone could not be loaded." />
      </AnimatedScreen>
    );
  }

  const status = getStatus(activeChild.id, milestone.id);
  const photos = getPhotos(activeChild.id, milestone.id);
  const tips = TIPS[milestone.category] ?? ['Celebrate small progress along the way.'];

  const share = () => {
    void Share.share({
      message: `${activeChild.name} achieved "${milestone.title}" on Mama & Me! 🎉`,
    });
  };

  const logAchievement = () => {
    markAchieved(activeChild.id, milestone.id, note.trim() || undefined);
    router.back();
  };

  return (
    <AnimatedScreen ambient={false}>
      <AppHeader title="Milestone" showBack />
      <ScrollView style={{ backgroundColor: colors.background }}>
        <AnimatedScreenBody className="pt-4 pb-8">
          <Heading size="h2" className="mb-2">
            {milestone.title}
          </Heading>
          <BodyText muted className="mb-4">
            {MILESTONE_CATEGORY_LABELS[milestone.category]} · {milestone.ageRangeMonths[0]}–
            {milestone.ageRangeMonths[1]} months
          </BodyText>
          <BodyText className="mb-6">{milestone.description}</BodyText>

          <Card elevated style={{ marginBottom: 16 }}>
            <BodyText semibold style={{ marginBottom: 8 }}>
              Tips
            </BodyText>
            {tips.map((tip, index) => (
              <BodyText key={`${milestone.id}-tip-${index}`} muted style={{ marginBottom: 4 }}>
                • {tip}
              </BodyText>
            ))}
          </Card>

          <Card muted style={{ marginBottom: 24, paddingVertical: 16, paddingHorizontal: 16 }}>
            <BodyText semibold style={{ marginBottom: 12 }}>
              Photo gallery
            </BodyText>
            <PhotoGallery
              photos={photos}
              onAdd={(uri) => {
                try {
                  addPhoto(activeChild.id, milestone.id, uri);
                } catch {
                  Alert.alert('Upload failed', 'Could not add this photo. Try again.');
                }
              }}
              onRemove={(uri) => removePhoto(activeChild.id, milestone.id, uri)}
              readOnly={status === 'achieved'}
            />
          </Card>

          {status === 'achieved' ? (
            <View style={{ gap: 10 }}>
              <BodyText semibold style={{ color: colors.success }}>
                ✓ Achieved
              </BodyText>
              <Button title="Share milestone" variant="outline" fullWidth onPress={share} />
              <Button title="Mark as pending" variant="ghost" fullWidth onPress={() => resetPending(activeChild.id, milestone.id)} />
            </View>
          ) : (
            <View style={{ gap: 10 }}>
              <DateField label="Achievement date" value={achievedDate} onChangeText={setAchievedDate} />
              <TextField label="Note (optional)" value={note} onChangeText={setNote} placeholder="What happened?" multiline />
              <Button title="Log achievement" fullWidth onPress={logAchievement} />
              <Button title="Share preview" variant="outline" fullWidth onPress={share} />
              <Button
                title="Skip for now"
                variant="ghost"
                fullWidth
                onPress={() => {
                  markSkipped(activeChild.id, milestone.id);
                  router.back();
                }}
              />
            </View>
          )}
        </AnimatedScreenBody>
      </ScrollView>
    </AnimatedScreen>
  );
}
