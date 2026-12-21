/**
 * @file SearchBar.tsx
 * @description Outlined pill with a filter button. Either a button that opens the search screen,
 *   or the text field of that screen.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-21
 * @module components/ui/SearchBar
 */
import { useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';

import { colors, MAX_FONT_SCALE } from '@/theme/tokens';

import { FilterIcon } from './icons';

interface CommonProps {
  placeholder: string;
  /** Both or none. Without them there is no filter icon. */
  filterLabel?: string;
  onFilter?: () => void;
  /** Shows a red dot on the filter icon. Say so in `filterLabel` too. */
  hasActiveFilters?: boolean;
}

interface ButtonProps extends CommonProps {
  onOpen: () => void;
}

interface FieldProps extends CommonProps {
  value: string;
  onChangeText: (text: string) => void;
  onSubmit?: () => void;
}

const ICON_SIZE = 24;
const MAX_QUERY_LENGTH = 100;

export function SearchBar(props: ButtonProps | FieldProps) {
  const { placeholder, filterLabel, onFilter, hasActiveFilters = false } = props;
  const [isFocused, setIsFocused] = useState(false);
  return (
    <View
      className={`h-[60px] flex-row items-center rounded-pill border bg-surface ${
        isFocused ? 'border-ink' : 'border-line'
      }`}
    >
      {'onOpen' in props ? (
        <Pressable
          accessibilityRole="search"
          accessibilityLabel={placeholder}
          onPress={props.onOpen}
          className="h-full flex-1 justify-center pl-8"
        >
          <Text
            numberOfLines={1}
            maxFontSizeMultiplier={MAX_FONT_SCALE}
            className="font-medium text-body text-muted"
          >
            {placeholder}
          </Text>
        </Pressable>
      ) : (
        <TextInput
          accessibilityLabel={placeholder}
          placeholder={placeholder}
          placeholderTextColor={colors.muted}
          value={props.value}
          onChangeText={props.onChangeText}
          onSubmitEditing={props.onSubmit}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          maxLength={MAX_QUERY_LENGTH}
          maxFontSizeMultiplier={MAX_FONT_SCALE}
          returnKeyType="search"
          autoCorrect={false}
          autoFocus
          // The border shows the focus instead of the square outline of browsers.
          className="h-full min-w-0 flex-1 pl-8 font-body text-body leading-none text-ink outline-none"
        />
      )}
      {onFilter ? (
        <>
          <View className="h-8 w-px bg-line" />
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={filterLabel}
            onPress={onFilter}
            className="h-full w-[76px] items-center justify-center active:opacity-70"
          >
            <FilterIcon color={colors.muted} size={ICON_SIZE} />
            {hasActiveFilters ? (
              <View className="absolute right-6 top-4 h-2 w-2 rounded-pill bg-accent" />
            ) : null}
          </Pressable>
        </>
      ) : null}
    </View>
  );
}
