/**
 * @file MapCredit.tsx
 * @description The credits that Geoapify and OpenStreetMap require where their places and
 *   routes are shown.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-21
 * @module components/MapCredit
 */
import { Linking, Pressable, Text, View } from 'react-native';

/** Wording and addresses are set by the two, so they are not translated. */
const CREDITS = [
  { text: 'Powered by Geoapify', url: 'https://www.geoapify.com/' },
  { text: '© OpenStreetMap contributors', url: 'https://www.openstreetmap.org/copyright' },
];

export function MapCredit() {
  return (
    <View className="flex-row flex-wrap gap-x-4">
      {CREDITS.map(({ text, url }) => (
        <Pressable
          key={url}
          accessibilityRole="link"
          onPress={() => void Linking.openURL(url)}
          className="min-h-touch justify-center active:opacity-70"
        >
          <Text className="font-medium text-caption text-muted underline">{text}</Text>
        </Pressable>
      ))}
    </View>
  );
}
