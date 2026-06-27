import { Pressable, Text, View, TextInput, type TextInputProps } from 'react-native';
import { useTheme } from '@/core/hooks/useTheme';

interface FormLabelProps {
  label: string;
  hint?: string;
  tooltip?: string;
  onTooltipPress?: () => void;
}

export function FormLabel({ label, hint, tooltip, onTooltipPress }: FormLabelProps) {
  const { typography, colors, radii } = useTheme();

  return (
    <View style={{ marginBottom: 8 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
        <Text style={typography.label}>{label}</Text>
        {tooltip ? (
          <Pressable
            onPress={onTooltipPress}
            accessibilityRole="button"
            accessibilityLabel={`More info about ${label}`}
            hitSlop={8}
            style={{
              width: 20,
              height: 20,
              borderRadius: radii.pill,
              backgroundColor: colors.surfaceMuted,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Text style={{ fontSize: 12, fontFamily: typography.label.fontFamily, color: colors.link }}>
              i
            </Text>
          </Pressable>
        ) : null}
      </View>
      {hint ? <Text style={[typography.caption, { marginTop: 2 }]}>{hint}</Text> : null}
    </View>
  );
}

export function InfoTooltip({ message, label }: { message: string; label: string }) {
  // Helper for screen-level Alert.alert usage
  return { message, label };
}

interface SegmentedControlProps<T extends string> {
  label: string;
  hint?: string;
  options: { value: T; label: string }[];
  value: T | null;
  onChange: (value: T) => void;
  error?: string;
}

export function SegmentedControl<T extends string>({
  label,
  hint,
  options,
  value,
  onChange,
  error,
}: SegmentedControlProps<T>) {
  const { colors, typography, radii, shadows } = useTheme();

  return (
    <View>
      <FormLabel label={label} hint={hint} />
      <View style={{ flexDirection: 'row', gap: 8 }}>
        {options.map((option) => {
          const selected = value === option.value;
          return (
            <Pressable
              key={option.value}
              onPress={() => onChange(option.value)}
              accessibilityRole="button"
              accessibilityState={{ selected }}
              style={({ pressed }) => [
                {
                  flex: 1,
                  paddingVertical: 12,
                  paddingHorizontal: 8,
                  borderRadius: radii.md,
                  borderWidth: 1,
                  borderColor: selected ? colors.accent : colors.borderStrong,
                  backgroundColor: selected ? colors.warningSurface : colors.surface,
                  alignItems: 'center',
                  opacity: pressed ? 0.9 : 1,
                },
                !selected ? shadows.card : undefined,
              ]}
            >
              <Text
                style={[
                  typography.label,
                  {
                    fontSize: 13,
                    color: selected ? colors.accentDark : colors.text,
                    textAlign: 'center',
                  },
                ]}
              >
                {option.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
      {error ? <FieldError message={error} /> : null}
    </View>
  );
}

interface SelectChipsProps<T extends string> {
  label: string;
  hint?: string;
  options: { value: T; label: string; hint?: string }[];
  value: T | null;
  onChange: (value: T) => void;
  error?: string;
}

export function SelectChips<T extends string>({
  label,
  hint,
  options,
  value,
  onChange,
  error,
}: SelectChipsProps<T>) {
  const { colors, typography, radii } = useTheme();

  return (
    <View>
      <FormLabel label={label} hint={hint} />
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {options.map((option) => {
          const selected = value === option.value;
          return (
            <Pressable
              key={option.value}
              onPress={() => onChange(option.value)}
              accessibilityRole="button"
              accessibilityState={{ selected }}
              style={{
                paddingVertical: 10,
                paddingHorizontal: 14,
                borderRadius: radii.pill,
                borderWidth: 1,
                borderColor: selected ? colors.accent : colors.borderStrong,
                backgroundColor: selected ? colors.warningSurface : colors.surface,
              }}
            >
              <Text
                style={[
                  typography.label,
                  { fontSize: 13, color: selected ? colors.accentDark : colors.text },
                ]}
              >
                {option.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
      {error ? <FieldError message={error} /> : null}
    </View>
  );
}

interface NumericInputProps extends Omit<TextInputProps, 'keyboardType'> {
  label: string;
  hint?: string;
  error?: string;
  unit?: string;
  tooltip?: string;
  onTooltipPress?: () => void;
}

export function NumericInput({
  label,
  hint,
  error,
  unit,
  tooltip,
  onTooltipPress,
  style,
  ...props
}: NumericInputProps) {
  const { colors, typography, radii } = useTheme();

  return (
    <View>
      <FormLabel
        label={unit ? `${label} (${unit})` : label}
        hint={hint}
        tooltip={tooltip}
        onTooltipPress={onTooltipPress}
      />
      <TextInput
        placeholderTextColor={colors.textMuted}
        accessibilityLabel={label}
        keyboardType="decimal-pad"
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

interface DateFieldProps extends Omit<TextInputProps, 'keyboardType'> {
  label: string;
  hint?: string;
  error?: string;
  recommended?: boolean;
}

export function DateField({ label, hint, error, recommended, ...props }: DateFieldProps) {
  const { colors, typography, radii } = useTheme();
  const labelText = recommended ? `${label} (recommended)` : label;

  return (
    <View>
      <FormLabel label={labelText} hint={hint} />
      <TextInput
        placeholder="YYYY-MM-DD"
        placeholderTextColor={colors.textMuted}
        accessibilityLabel={labelText}
        keyboardType="numbers-and-punctuation"
        autoCapitalize="none"
        autoCorrect={false}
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
        ]}
        {...props}
      />
      {error ? <FieldError message={error} /> : null}
    </View>
  );
}

export function FieldError({ message }: { message: string }) {
  const { colors, typography } = useTheme();
  return (
    <Text style={[typography.caption, { color: colors.error, marginTop: 6 }]} accessibilityRole="alert">
      {message}
    </Text>
  );
}
