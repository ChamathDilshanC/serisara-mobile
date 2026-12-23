/**
 * @file trips.tsx
 * @description Trips tab: the trip being planned, for everybody, and the saved trips of signed-in
 *   users.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-23
 * @module app/(tabs)/trips
 */
import { useRouter } from 'expo-router';
import { Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  ActionBar,
  ArrowRightIcon,
  Backdrop,
  PlusIcon,
  PrimaryButton,
  TripsIcon,
} from '@/components/ui';
import { RequireSignIn } from '@/features/auth';
import { SavedTripList } from '@/features/trips';
import { useTranslation } from '@/lib/i18n';
import { useTripDraft } from '@/stores/tripDraft';

/**
 * The title stays at the top. The action to plan sits centred at the bottom, within reach of the
 * thumb, and below the list instead of over it, so it never hides the last trip.
 */
export default function TripsScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const { top } = useSafeAreaInsets();
  const stops = useTripDraft((state) => state.stops.length);
  return (
    <View className="flex-1" style={{ paddingTop: top + 24 }}>
      <Backdrop />
      <Text accessibilityRole="header" className="px-screen font-title text-title text-on-surface">
        {t('trips.title')}
      </Text>
      <View className="flex-1">
        <RequireSignIn icon={TripsIcon} title={t('trips.guest.title')} text={t('trips.guest.text')}>
          <SavedTripList />
        </RequireSignIn>
      </View>
      <ActionBar isCentered>
        <PrimaryButton
          icon={stops > 0 ? ArrowRightIcon : PlusIcon}
          label={stops > 0 ? t('trips.continue', { stops }) : t('trips.plan')}
          onPress={() => router.push('/trip')}
        />
      </ActionBar>
    </View>
  );
}
