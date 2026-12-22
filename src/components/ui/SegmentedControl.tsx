/**
 * @file SegmentedControl.tsx
 * @description Few short choices side by side. The highlight slides to the chosen one.
 * @author ChamathDilshanC
 * @created 2026-12-21
 * @lastModified 2026-12-22
 * @module components/ui/SegmentedControl
 */
import { useEffect, useState } from 'react';
import { Animated, Easing, Pressable, Text, View } from 'react-native';

import { useReducedMotion } from '@/lib/useReducedMotion';
import { MAX_FONT_SCALE, shadow } from '@/theme/tokens';

interface SegmentedControlProps<Value extends string | number> {
  /** What is chosen, read by screen readers. */
  label: string;
  options: { value: Value; label: string }[];
  value: Value;
  onChange: (value: Value) => void;
}

const SLIDE_MS = 200;
const PADDING = 4;

export function SegmentedControl<Value extends string | number>({
  label,
  options,
  value,
  onChange,
}: SegmentedControlProps<Value>) {
  const isReduced = useReducedMotion();
  const [width, setWidth] = useState(0);
  const index = Math.max(
    0,
    options.findIndex((option) => option.value === value),
  );
  const [slide] = useState(() => new Animated.Value(index));
  useEffect(() => {
    if (isReduced) {
      slide.setValue(index);
      return;
    }
    const move = Animated.timing(slide, {
      toValue: index,
      duration: SLIDE_MS,
      easing: Easing.out(Easing.ease),
      useNativeDriver: true,
    });
    move.start();
    return () => move.stop();
  }, [index, isReduced, slide]);

  const segment = Math.max(0, width - 2 * PADDING) / options.length;
  return (
    <View
      accessibilityRole="radiogroup"
      accessibilityLabel={label}
      onLayout={({ nativeEvent }) => setWidth(nativeEvent.layout.width)}
      style={{ padding: PADDING }}
      className="flex-row rounded-pill bg-surface-strong"
    >
      <Animated.View
        aria-hidden
        // Not as classes: an animated view does not get those that place it.
        style={{
          position: 'absolute',
          top: PADDING,
          bottom: PADDING,
          left: PADDING,
          width: segment,
          transform: [{ translateX: Animated.multiply(slide, segment) }],
        }}
      >
        <View className="flex-1 rounded-pill bg-surface" style={shadow} />
      </Animated.View>
      {options.map((option) => {
        const isSelected = option.value === value;
        return (
          <Pressable
            key={option.value}
            accessibilityRole="radio"
            accessibilityLabel={option.label}
            aria-checked={isSelected}
            onPress={() => onChange(option.value)}
            className="min-h-touch flex-1 items-center justify-center px-1 active:opacity-70"
          >
            <Text
              numberOfLines={1}
              maxFontSizeMultiplier={MAX_FONT_SCALE}
              className={`text-caption ${isSelected ? 'font-label text-ink' : 'font-medium text-muted'}`}
            >
              {option.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}
