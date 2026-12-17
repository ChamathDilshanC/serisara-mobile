/**
 * @file Photo.tsx
 * @description A photo that fills its parent. Without one, or if it cannot be loaded, a neutral
 *   gradient.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-17
 * @module components/ui/Photo
 */
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { colors, placeholder } from '@/theme/tokens';

import { PhotoIcon } from './icons';

interface PhotoProps {
  url: string | null | undefined;
  /** Describes the photo. Leave it out where the name stands next to it. */
  label?: string;
}

const FADE_MS = 200;
const ICON_SIZE = 40;

export function Photo({ url, label }: PhotoProps) {
  const [failedUrl, setFailedUrl] = useState<string | null>(null);
  if (!url || url === failedUrl) {
    return (
      <LinearGradient colors={placeholder} style={StyleSheet.absoluteFill}>
        <View className="flex-1 items-center justify-center opacity-40">
          <PhotoIcon color={colors['on-dark']} size={ICON_SIZE} strokeWidth={1.5} />
        </View>
      </LinearGradient>
    );
  }
  return (
    <Image
      source={{ uri: url }}
      style={StyleSheet.absoluteFill}
      contentFit="cover"
      // Photos are ours or the user's own, so they may stay on the device. Never use this
      // component for photos from Google.
      cachePolicy="memory-disk"
      transition={FADE_MS}
      accessible={label !== undefined}
      accessibilityLabel={label}
      onError={() => setFailedUrl(url)}
    />
  );
}
