import { TextInput, View, Text, type TextInputProps } from 'react-native';
import { useTheme } from '@/core/hooks/useTheme';
import { FieldError } from '@/shared/components/ui/form';

interface TextFieldProps extends TextInputProps {
  label: string;
  hint?: string;
  error?: string;
  hideLabel?: boolean;
}

export function TextField({ label, hint, error, hideLabel, style, ...props }: TextFieldProps) {
  const { colors, typography, radii } = useTheme();

  return (
    <View>
      {!hideLabel ? (
        <View style={{ marginBottom: 8 }}>
          <Text style={typography.label}>{label}</Text>
          {hint ? <Text style={[typography.caption, { marginTop: 2 }]}>{hint}</Text> : null}
        </View>
      ) : null}
      <TextInput
        placeholderTextColor={colors.textMuted}
        accessibilityLabel={label}
        style={[
          typography.body,
          {
            backgroundColor: colors.surface,
            borderWidth: 1,
            borderColor: error ? colors.error : colors.borderStrong,
            borderRadius: radii.md,
            paddingHorizontal: 14,
            paddingVertical: 12,
            color: colors.text,
          },
          style,
        ]}
        {...props}
      />
      {error ? <FieldError message={error} /> : null}
    </View>
  );
}
