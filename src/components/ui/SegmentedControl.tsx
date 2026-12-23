/**
 * @file SegmentedControl.tsx
 * @description One choice of a few, as the segmented buttons of Material 3: outlined segments,
 *   the chosen one tonal with a check mark. Screen readers hear a group of radio buttons.
 * @author ChamathDilshanC
 * @created 2026-12-21
 * @lastModified 2026-12-23
 * @module components/ui/SegmentedControl
 */
import { Text, View } from 'react-native';

import { colors, MAX_FONT_SCALE, ripples } from '@/theme/tokens';

import { CheckIcon } from './icons';
import { Ripple } from './paper';

interface SegmentedControlProps<Value extends string | number> {
  /** What is chosen, read by screen readers. */
  label: string;
  options: { value: Value; label: string }[];
  value: Value;
  onChange: (value: Value) => void;
}

const CHECK_SIZE = 16;

export function SegmentedControl<Value extends string | number>({
  label,
  options,
  value,
  onChange,
}: SegmentedControlProps<Value>) {
  return (
    <View
      accessibilityRole="radiogroup"
      accessibilityLabel={label}
      className="flex-row overflow-hidden rounded-pill border border-outline"
    >
      {options.map((option, index) => {
        const isSelected = option.value === value;
        return (
          <Ripple
            key={option.value}
            accessibilityRole="radio"
            accessibilityLabel={option.label}
            aria-checked={isSelected}
            onPress={() => onChange(option.value)}
            rippleColor={ripples['on-surface']}
            className={`min-h-touch flex-1 flex-row items-center justify-center gap-1 px-1 ${
              index > 0 ? 'border-l border-outline' : ''
            } ${isSelected ? 'bg-secondary-container' : ''}`}
          >
            <>
              {isSelected ? (
                <CheckIcon color={colors['on-secondary-container']} size={CHECK_SIZE} />
              ) : null}
              <Text
                numberOfLines={1}
                maxFontSizeMultiplier={MAX_FONT_SCALE}
                className={`font-label text-caption ${
                  isSelected ? 'text-on-secondary-container' : 'text-on-surface'
                }`}
              >
                {option.label}
              </Text>
            </>
          </Ripple>
        );
      })}
    </View>
  );
}
