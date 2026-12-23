/**
 * @file ExpandableText.tsx
 * @description Grey paragraph. A long one fades out at the bottom until the user wants to read
 *   more.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-23
 * @module components/ui/ExpandableText
 */
import { LinearGradient } from 'expo-linear-gradient';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { fadeToSurface } from '@/theme/tokens';

interface ExpandableTextProps {
  text: string;
  moreLabel: string;
  lessLabel: string;
}

/** Shorter texts are shown in full. Browsers do not report the number of lines, so it is estimated. */
const LONG_TEXT = 200;
const COLLAPSED_LINES = 5;

export function ExpandableText({ text, moreLabel, lessLabel }: ExpandableTextProps) {
  const [isOpen, setIsOpen] = useState(false);
  const isLong = text.length > LONG_TEXT;
  const isCut = isLong && !isOpen;
  return (
    <View>
      <View>
        <Text
          numberOfLines={isCut ? COLLAPSED_LINES : undefined}
          className="font-body text-body text-on-surface-variant"
        >
          {text}
        </Text>
        {isCut ? (
          <View pointerEvents="none" style={[StyleSheet.absoluteFill, styles.lowerHalf]}>
            <LinearGradient colors={fadeToSurface} style={StyleSheet.absoluteFill} />
          </View>
        ) : null}
      </View>
      {isLong ? (
        <Pressable
          accessibilityRole="button"
          aria-expanded={isOpen}
          onPress={() => setIsOpen(!isOpen)}
          className="min-h-touch justify-center self-start active:opacity-70"
        >
          <Text className="font-label text-label text-on-surface">
            {isOpen ? lessLabel : moreLabel}
          </Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({ lowerHalf: { top: '50%' } });
