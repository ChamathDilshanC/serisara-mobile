/**
 * @file OtpInput.tsx
 * @description A code of digits with one box per digit, typed into one hidden field, so that
 *   typing, deleting, pasting and the code offered by the keyboard all work the same way.
 * @author ChamathDilshanC
 * @created 2026-12-22
 * @lastModified 2026-12-23
 * @module components/ui/OtpInput
 */
import { useEffect, useState } from 'react';
import { Animated, Easing, Platform, StyleSheet, Text, TextInput, View } from 'react-native';

import { useReducedMotion } from '@/lib/useReducedMotion';
import { colors, MAX_FONT_SCALE, motion, radii, rings } from '@/theme/tokens';

type OtpState = 'idle' | 'error' | 'success';

interface OtpInputProps {
  value: string;
  /** Gets digits only, at most `length`. Spaces and dashes of a pasted code are dropped. */
  onChange: (digits: string) => void;
  /** Visible above the boxes, and the name of the field for screen readers. */
  label: string;
  length?: number;
  /** Below the boxes while there is neither an error nor a success. */
  hint?: string;
  error?: string | null;
  /** Shown in green below the boxes once the code is accepted. */
  success?: string | null;
  autoFocus?: boolean;
  isDisabled?: boolean;
}

/** A shake that settles: left, right, a little left, still. */
const SHAKE = { at: [0, 0.25, 0.5, 0.75, 1], by: [0, -6, 5, -2, 0], ms: 320 };
/** How far a new digit rolls up into its box. */
const ROLL_BY = 24;
const BLINK_MS = 550;
const CARET = { width: 2, height: 26 };

/**
 * iOS offers a code from Mail or Messages above the keyboard for `oneTimeCode`. Android passes
 * `sms-otp` to the autofill service, which on recent versions also offers codes from
 * notifications. Codes arrive by email, so the SMS Retriever API does not apply.
 */
const autofill = () => (Platform.OS === 'android' ? 'sms-otp' : 'one-time-code');

/**
 * The boxes are hidden from screen readers: they read the one field, its value and its hint. The
 * caret stays after the last digit, so backspace always empties the box before it.
 */
export function OtpInput({
  value,
  onChange,
  label,
  length = 6,
  hint,
  error = null,
  success = null,
  autoFocus = false,
  isDisabled = false,
}: OtpInputProps) {
  const isReduced = useReducedMotion();
  const [isFocused, setIsFocused] = useState(false);
  const [shake] = useState(() => new Animated.Value(0));
  const state: OtpState = error ? 'error' : success ? 'success' : 'idle';
  const active = isFocused && state === 'idle' ? Math.min(value.length, length - 1) : -1;

  useEffect(() => {
    if (!error || isReduced) return;
    shake.setValue(0);
    const animation = Animated.timing(shake, {
      toValue: 1,
      duration: SHAKE.ms,
      easing: Easing.out(Easing.ease),
      useNativeDriver: true,
    });
    animation.start();
    return () => animation.stop();
  }, [error, isReduced, shake]);

  const status = error ?? success ?? hint;
  return (
    <View className="gap-3">
      <Text
        maxFontSizeMultiplier={MAX_FONT_SCALE}
        className="font-label text-caption text-on-surface"
      >
        {label}
      </Text>
      <Animated.View
        style={{
          transform: [
            { translateX: shake.interpolate({ inputRange: SHAKE.at, outputRange: SHAKE.by }) },
          ],
        }}
      >
        <View aria-hidden className="flex-row justify-center gap-2">
          {Array.from({ length }, (_, index) => (
            <Slot
              key={index}
              digit={value[index]}
              isActive={index === active}
              state={state}
              isReduced={isReduced}
            />
          ))}
        </View>
        <TextInput
          testID="otp-input"
          value={value}
          onChangeText={(text) => onChange(text.replace(/\D/g, '').slice(0, length))}
          accessibilityLabel={label}
          accessibilityHint={status ?? undefined}
          aria-disabled={isDisabled}
          editable={!isDisabled}
          autoFocus={autoFocus}
          autoComplete={autofill()}
          textContentType="oneTimeCode"
          inputMode="numeric"
          keyboardType="number-pad"
          caretHidden
          selection={{ start: value.length, end: value.length }}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          // Covers the boxes, so a tap on any of them opens the keyboard.
          style={[StyleSheet.absoluteFill, { opacity: 0, color: 'transparent' }]}
        />
      </Animated.View>
      {status ? (
        <Text
          accessibilityRole={error ? 'alert' : undefined}
          accessibilityLiveRegion="polite"
          maxFontSizeMultiplier={MAX_FONT_SCALE}
          className={`text-caption ${
            error
              ? 'font-medium text-error'
              : success
                ? 'font-medium text-tertiary'
                : 'font-body text-on-surface-variant'
          }`}
        >
          {status}
        </Text>
      ) : null}
    </View>
  );
}

interface SlotProps {
  digit: string | undefined;
  isActive: boolean;
  state: OtpState;
  isReduced: boolean;
}

const BORDERS: Record<OtpState, string> = {
  idle: 'border-outline-variant',
  error: 'border-error',
  success: 'border-tertiary',
};

function Slot({ digit, isActive, state, isReduced }: SlotProps) {
  const border = isActive ? 'border-primary' : BORDERS[state];
  const ring = {
    idle: isActive ? rings.action : undefined,
    error: rings.danger,
    success: rings.success,
  }[state];
  return (
    <View
      testID={digit ? 'otp-slot-filled' : 'otp-slot'}
      style={ring ? { boxShadow: ring } : undefined}
      className={`h-14 max-w-[52px] flex-1 items-center justify-center overflow-hidden rounded-panel border bg-surface-container-lowest ${border}`}
    >
      {digit ? (
        // A new key for each digit, so that a changed digit rolls in again.
        <Digit key={digit} digit={digit} isReduced={isReduced} />
      ) : isActive ? (
        <Caret isReduced={isReduced} />
      ) : null}
    </View>
  );
}

function Digit({ digit, isReduced }: { digit: string; isReduced: boolean }) {
  const [roll] = useState(() => new Animated.Value(isReduced ? 1 : 0));
  useEffect(() => {
    if (isReduced) return;
    const animation = Animated.timing(roll, {
      toValue: 1,
      duration: motion.riseMs,
      easing: Easing.out(Easing.back(1.2)),
      useNativeDriver: true,
    });
    animation.start();
    return () => animation.stop();
  }, [isReduced, roll]);
  return (
    <Animated.View
      style={{
        opacity: roll,
        transform: [
          { translateY: roll.interpolate({ inputRange: [0, 1], outputRange: [ROLL_BY, 0] }) },
        ],
      }}
    >
      <Text
        maxFontSizeMultiplier={MAX_FONT_SCALE}
        style={{ fontVariant: ['tabular-nums'] }}
        className="font-label text-heading text-on-surface"
      >
        {digit}
      </Text>
    </Animated.View>
  );
}

/** Blinks while the field waits for a digit; stands still with reduced motion. */
function Caret({ isReduced }: { isReduced: boolean }) {
  const [opacity] = useState(() => new Animated.Value(1));
  useEffect(() => {
    if (isReduced) return;
    const step = (toValue: number) =>
      Animated.timing(opacity, { toValue, duration: 0, delay: BLINK_MS, useNativeDriver: true });
    const animation = Animated.loop(Animated.sequence([step(0), step(1)]));
    animation.start();
    return () => {
      animation.stop();
      opacity.setValue(1);
    };
  }, [isReduced, opacity]);
  return (
    <Animated.View
      testID="otp-caret"
      style={{ ...CARET, opacity, borderRadius: radii.pill, backgroundColor: colors.primary }}
    />
  );
}
