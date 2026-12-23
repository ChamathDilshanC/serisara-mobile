/**
 * @file TextField.tsx
 * @description Text input with a label, a hint and an error: the outlined text field of Material 3
 *   from React Native Paper, whose label moves into the border when it has the focus or a value.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-23
 * @module components/ui/TextField
 */
import { Text, type TextInputProps, View } from 'react-native';
import { TextInput } from 'react-native-paper';

import { colors, MAX_FONT_SCALE, radii } from '@/theme/tokens';

interface TextFieldProps extends Pick<
  TextInputProps,
  | 'autoComplete'
  | 'autoCapitalize'
  | 'autoFocus'
  | 'inputMode'
  | 'maxLength'
  | 'onSubmitEditing'
  | 'textContentType'
> {
  label: string;
  value: string;
  onChangeText: (text: string) => void;
  hint?: string;
  error?: string | null;
}

export function TextField({ label, hint, error, ...input }: TextFieldProps) {
  return (
    <View className="gap-1.5">
      <TextInput
        {...input}
        mode="outlined"
        label={label}
        accessibilityLabel={label}
        accessibilityHint={hint}
        error={Boolean(error)}
        maxFontSizeMultiplier={MAX_FONT_SCALE}
        outlineColor={colors.outline}
        activeOutlineColor={colors.primary}
        textColor={colors['on-surface']}
        outlineStyle={{ borderRadius: radii.tile }}
        style={{ backgroundColor: colors['surface-container-lowest'] }}
      />
      {error ? (
        <Text accessibilityRole="alert" className="px-4 font-medium text-small text-error">
          {error}
        </Text>
      ) : hint ? (
        <Text className="px-4 font-medium text-small text-on-surface-variant">{hint}</Text>
      ) : null}
    </View>
  );
}
