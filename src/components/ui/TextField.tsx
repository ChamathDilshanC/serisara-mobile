/**
 * @file TextField.tsx
 * @description Text input with a visible label, a hint and an error.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-17
 * @module components/ui/TextField
 */
import { useState } from 'react';
import { Text, TextInput, type TextInputProps, View } from 'react-native';

import { colors, MAX_FONT_SCALE } from '@/theme/tokens';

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
  const [isFocused, setIsFocused] = useState(false);
  const border = error ? 'border-accent' : isFocused ? 'border-ink' : 'border-line';
  return (
    <View className="gap-2">
      <Text className="font-label text-label text-ink">{label}</Text>
      <TextInput
        {...input}
        accessibilityLabel={label}
        accessibilityHint={hint}
        placeholderTextColor={colors.muted}
        maxFontSizeMultiplier={MAX_FONT_SCALE}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        className={`h-[56px] rounded-chip border bg-surface px-5 font-body text-body leading-none text-ink outline-none ${border}`}
      />
      {error ? (
        <Text accessibilityRole="alert" className="font-medium text-caption text-traffic-jam">
          {error}
        </Text>
      ) : hint ? (
        <Text className="font-medium text-caption text-muted">{hint}</Text>
      ) : null}
    </View>
  );
}
