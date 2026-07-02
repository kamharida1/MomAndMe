import { useEffect, useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, ScrollView, View } from 'react-native';
import { router } from 'expo-router';
import {
  AnimatedScreen,
  AnimatedScreenBody,
  AppHeader,
  BodyText,
  Button,
  TextField,
} from '@/shared/components/ui';
import { SelectChips } from '@/shared/components/ui/form';
import { ToggleRow } from '@/shared/components/ui/onboarding';
import { useAuthStore } from '@/core/stores';
import { useCommunityStore } from '@/features/community/stores/community-store';
import { useCommunityDraftStore } from '@/features/community/stores/community-draft-store';
import { COMMUNITY_CATEGORIES, CREATE_PROMPTS, type CommunityCategory } from '@/features/community/data/community-data';
import { CommunityPhotoPicker } from '@/features/community/components/community-components';
import { useNetworkStatus } from '@/core/hooks/useNetworkStatus';
import { OfflineBanner } from '@/features/dashboard/components/dashboard-components';

const MAX_CHARS = 500;
const CATEGORY_OPTIONS = COMMUNITY_CATEGORIES.filter((c) => c.id !== 'all').map((c) => ({
  value: c.id,
  label: c.label,
}));

export default function CreatePostScreen() {
  const profile = useAuthStore((s) => s.profile);
  const { createPost } = useCommunityStore();
  const { draft, saveDraft, clearDraft } = useCommunityDraftStore();
  const { isOffline } = useNetworkStatus();
  const [content, setContent] = useState('');
  const [category, setCategory] = useState<string>('newborn');
  const [anonymous, setAnonymous] = useState(false);
  const [photoUri, setPhotoUri] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (draft) {
      setContent(draft.content);
      setCategory(draft.category);
      setAnonymous(draft.anonymous);
      setPhotoUri(draft.photoUri);
    }
  }, [draft]);

  const charsLeft = MAX_CHARS - content.length;
  const authorName = profile?.full_name?.split(' ')[0] ?? 'You';

  const persistDraft = () => {
    if (!content.trim() && !photoUri) {
      clearDraft();
      return;
    }
    saveDraft({ content, category, anonymous, photoUri });
  };

  const submit = () => {
    if (submitting) return;
    const trimmed = content.trim();
    if (!trimmed) {
      Alert.alert('Write something', 'Share a question or experience before posting.');
      return;
    }
    if (trimmed.length > MAX_CHARS) {
      Alert.alert('Too long', `Posts must be ${MAX_CHARS} characters or less.`);
      return;
    }

    setSubmitting(true);
    try {
      const id = createPost({
        content: trimmed,
        category: category as CommunityCategory,
        isAnonymous: anonymous,
        authorName,
        photoUri,
      });
      clearDraft();
      if (isOffline) {
        Alert.alert('Saved locally', 'Your post will appear in the feed. It will sync when online.');
      }
      router.replace({ pathname: '/(app)/community/[postId]' as never, params: { postId: id } });
    } catch {
      Alert.alert('Post failed', 'Please try again.');
      setSubmitting(false);
    }
  };

  const discard = () => {
    if (!content.trim() && !photoUri) {
      router.back();
      return;
    }
    Alert.alert('Discard post?', 'Your draft will be lost.', [
      { text: 'Keep editing', style: 'cancel' },
      {
        text: 'Discard',
        style: 'destructive',
        onPress: () => {
          clearDraft();
          router.back();
        },
      },
    ]);
  };

  return (
    <AnimatedScreen ambient={false}>
      <AppHeader title="Create post" showBack />
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} className="flex-1">
        <ScrollView keyboardShouldPersistTaps="handled">
          <AnimatedScreenBody className="pt-4 pb-8">
            {isOffline ? <OfflineBanner message="Offline — post will be saved locally." /> : null}
            {draft ? (
              <BodyText muted style={{ marginBottom: 12 }}>
                Draft restored — last edited {new Date(draft.updatedAt).toLocaleString()}
              </BodyText>
            ) : null}

            <BodyText muted style={{ marginBottom: 12 }}>
              {CREATE_PROMPTS[0]}
            </BodyText>

            <SelectChips label="Category" options={CATEGORY_OPTIONS} value={category} onChange={setCategory} />

            <ToggleRow
              label="Post anonymously"
              description="Hide your name from other moms"
              value={anonymous}
              onValueChange={setAnonymous}
            />

            <CommunityPhotoPicker uri={photoUri} onPick={setPhotoUri} onRemove={() => setPhotoUri(null)} />

            <TextField
              label="Your post"
              value={content}
              onChangeText={setContent}
              placeholder="What's on your mind?"
              multiline
            />
            <BodyText muted style={{ marginBottom: 16, textAlign: 'right' }}>
              {charsLeft} characters left
            </BodyText>

            <View className="gap-3">
              <Button title="Post to community" fullWidth loading={submitting} onPress={submit} />
              <Button title="Save draft" variant="outline" fullWidth onPress={persistDraft} />
              <Button title="Discard" variant="ghost" fullWidth onPress={discard} />
            </View>
          </AnimatedScreenBody>
        </ScrollView>
      </KeyboardAvoidingView>
    </AnimatedScreen>
  );
}
