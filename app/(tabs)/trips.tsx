/**
 * @file trips.tsx
 * @description The user's trips.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-17
 * @module app/(tabs)/trips
 */
import { View } from 'react-native';

import { EmptyState, TripsIcon } from '@/components/ui';
import { useTranslation } from '@/lib/i18n';

export default function TripsScreen() {
  const { t } = useTranslation();
  return (
    <View className="flex-1 justify-center">
      <EmptyState icon={TripsIcon} title={t('trips.empty.title')} text={t('trips.empty.text')} />
    </View>
  );
}
