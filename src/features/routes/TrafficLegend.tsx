/**
 * @file TrafficLegend.tsx
 * @description Explains the colours of the line on the map.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-17
 * @module features/routes/TrafficLegend
 */
import { Text, View } from 'react-native';

import { useTranslation } from '@/lib/i18n';

const ITEMS = [
  { key: 'normal', color: 'bg-traffic-normal' },
  { key: 'slow', color: 'bg-traffic-slow' },
  { key: 'jam', color: 'bg-traffic-jam' },
] as const;

export function TrafficLegend() {
  const { t } = useTranslation();
  return (
    <View className="flex-row flex-wrap gap-5">
      {ITEMS.map(({ key, color }) => (
        <View key={key} accessible className="flex-row items-center gap-2">
          <View className={`h-2 w-5 rounded-pill ${color}`} />
          <Text className="font-medium text-caption text-muted">{t(`route.legend.${key}`)}</Text>
        </View>
      ))}
    </View>
  );
}
