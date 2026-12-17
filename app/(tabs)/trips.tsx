/**
 * @file trips.tsx
 * @description Trips tab: the trip being planned, for everybody, and the saved trips of signed-in
 *   users.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-17
 * @module app/(tabs)/trips
 */
import { useRouter } from 'expo-router';
import { Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { EmptyState, PrimaryButton, TripsIcon } from '@/components/ui';
import { RequireSignIn } from '@/features/auth';
import { useTranslation } from '@/lib/i18n';
import { useTripDraft } from '@/stores/tripDraft';

export default function TripsScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const { top } = useSafeAreaInsets();
  const stops = useTripDraft((state) => state.stops.length);
  return (
    <View className="flex-1" style={{ paddingTop: top + 24 }}>
      <View className="gap-6 px-screen">
        <Text accessibilityRole="header" className="font-title text-title text-ink">
          {t('trips.title')}
        </Text>
        <PrimaryButton
          label={stops > 0 ? t('trips.continue', { stops }) : t('trips.plan')}
          onPress={() => router.push('/trip')}
        />
      </View>
      <RequireSignIn icon={TripsIcon} title={t('trips.guest.title')} text={t('trips.guest.text')}>
        <View className="flex-1 justify-center">
          <EmptyState
            icon={TripsIcon}
            title={t('trips.empty.title')}
            text={t('trips.empty.text')}
          />
        </View>
      </RequireSignIn>
    </View>
  );
}
