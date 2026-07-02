import { Image, Pressable, ScrollView, Text, View } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { useTheme } from '@/core/hooks/useTheme';
import { Button, BodyText } from '@/shared/components/ui';

export function PhotoGallery({
  photos,
  onAdd,
  onRemove,
  readOnly,
}: {
  photos: string[];
  onAdd: (uri: string) => void;
  onRemove: (uri: string) => void;
  readOnly?: boolean;
}) {
  const { colors, typography, radii } = useTheme();

  const pick = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      quality: 0.8,
    });
    if (!result.canceled && result.assets[0]?.uri) {
      onAdd(result.assets[0].uri);
    }
  };

  if (photos.length === 0 && readOnly) {
    return (
      <View style={{ alignItems: 'center', paddingVertical: 16 }}>
        <BodyText muted>📷 Capture the moment</BodyText>
        <BodyText muted style={{ marginTop: 4, fontSize: 12 }}>
          No photos yet
        </BodyText>
      </View>
    );
  }

  return (
    <View>
      {photos.length > 0 ? (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 12 }}>
          {photos.map((uri) => (
            <View key={uri} style={{ marginRight: 10, position: 'relative' }}>
              <Image
                source={{ uri }}
                style={{ width: 120, height: 120, borderRadius: radii.md }}
                resizeMode="cover"
              />
              {!readOnly ? (
                <Pressable
                  onPress={() => onRemove(uri)}
                  style={{
                    position: 'absolute',
                    top: 4,
                    right: 4,
                    backgroundColor: colors.error,
                    borderRadius: 10,
                    width: 20,
                    height: 20,
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Text style={{ color: '#FFF', fontSize: 12 }}>×</Text>
                </Pressable>
              ) : null}
            </View>
          ))}
        </ScrollView>
      ) : (
        <BodyText muted style={{ marginBottom: 12, textAlign: 'center' }}>
          No photos yet — add one to remember this milestone.
        </BodyText>
      )}
      {!readOnly ? (
        <Button title="Add photo" size="sm" variant="outline" onPress={() => void pick()} />
      ) : null}
    </View>
  );
}
