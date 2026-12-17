/**
 * @file index.tsx
 * @description Start screen of the foundation. The home screen replaces it.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-17
 * @module app/index
 */
import { Text, View } from 'react-native';

export default function StartScreen() {
  return (
    <View className="flex-1 justify-center bg-surface px-screen">
      <Text accessibilityRole="header" className="font-title text-title text-ink">
        Serisara
      </Text>
      <Text className="font-body text-body text-muted">Explore Sri Lanka</Text>
    </View>
  );
}
