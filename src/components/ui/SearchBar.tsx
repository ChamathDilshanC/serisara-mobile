/**
 * @file SearchBar.tsx
 * @description The search bar of Material 3: a tonal pill with a search icon and a filter button.
 *   Either a button that opens the search screen, or the text field of that screen.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-23
 * @module components/ui/SearchBar
 */
import { useState } from 'react';
import { Text, TextInput, View } from 'react-native';

import { colors, MAX_FONT_SCALE, ripples } from '@/theme/tokens';

import { FilterIcon, SearchIcon } from './icons';
import { Ripple } from './paper';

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

const ICON_SIZE = 22;
const MAX_QUERY_LENGTH = 100;

export function SearchBar(props: ButtonProps | FieldProps) {
  const { placeholder, filterLabel, onFilter, hasActiveFilters = false } = props;
  const [isFocused, setIsFocused] = useState(false);
  return (
    <View
      className={`h-[56px] flex-row items-center overflow-hidden rounded-pill border bg-surface-container-high pl-5 ${
        isFocused ? 'border-primary' : 'border-surface-container-high'
      }`}
    >
      <SearchIcon color={colors['on-surface']} size={ICON_SIZE} />
      {'onOpen' in props ? (
        <Ripple
          accessibilityRole="search"
          accessibilityLabel={placeholder}
          onPress={props.onOpen}
          rippleColor={ripples['on-surface']}
          className="h-full flex-1 justify-center pl-3"
        >
          <Text
            numberOfLines={1}
            maxFontSizeMultiplier={MAX_FONT_SCALE}
            className="font-medium text-body text-on-surface-variant"
          >
            {placeholder}
          </Text>
        </Ripple>
      ) : (
        <TextInput
          accessibilityLabel={placeholder}
          placeholder={placeholder}
          placeholderTextColor={colors['on-surface-variant']}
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
          className="h-full min-w-0 flex-1 pl-3 font-body text-body leading-none text-on-surface outline-none"
        />
      )}
      {onFilter ? (
        <>
          <Ripple
            accessibilityRole="button"
            accessibilityLabel={filterLabel}
            onPress={onFilter}
            rippleColor={ripples['on-surface']}
            borderless
            className="mr-1 h-12 w-12 items-center justify-center overflow-hidden rounded-pill"
          >
            <>
              <FilterIcon color={colors['on-surface-variant']} size={ICON_SIZE} />
              {hasActiveFilters ? (
                <View className="absolute right-2.5 top-2.5 h-2 w-2 rounded-pill bg-stop" />
              ) : null}
            </>
          </Ripple>
        </>
      ) : null}
    </View>
  );
}
