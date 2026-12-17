/**
 * @file trips.tsx
 * @description The user's trips, and the way into the planner.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-17
 * @module app/(tabs)/trips
 */
import { useRouter } from 'expo-router';
import { Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { EmptyState, TripsIcon } from '@/components/ui';
import { useTranslation } from '@/lib/i18n';
import { useTripDraft } from '@/stores/tripDraft';

export default function TripsScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const { top } = useSafeAreaInsets();
  const stops = useTripDraft((state) => state.stops.length);
  return (
    <View className="flex-1 px-screen" style={{ paddingTop: top + 24 }}>
      <Text accessibilityRole="header" className="font-title text-title text-ink">
        {t('trips.title')}
      </Text>
      <View className="flex-1 justify-center">
        <EmptyState
          icon={TripsIcon}
          title={t('trips.empty.title')}
          text={t('trips.empty.text')}
          action={{
            label: stops > 0 ? t('trips.continue', { stops }) : t('trips.plan'),
            onPress: () => router.push('/trip'),
          }}
        />
      </View>
    </View>
  );
}
