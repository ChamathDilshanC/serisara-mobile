/**
 * @file PlaceActions.tsx
 * @description The two buttons below a place: add it to the trip, and get directions.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-17
 * @module features/place/PlaceActions
 */
import { useRouter } from 'expo-router';
import { Linking, Text, View } from 'react-native';

import { DirectionsIcon, PrimaryButton, SendIcon, TripsIcon } from '@/components/ui';
import { useTranslation } from '@/lib/i18n';
import { googleMapsDirectionsUrl } from '@/lib/navigation';
import { MAX_STOPS, type NewStop, useTripDraft } from '@/stores/tripDraft';

export function PlaceActions({ stop }: { stop: NewStop }) {
  const { t } = useTranslation();
  const router = useRouter();
  const isFull = useTripDraft(({ stops }) => stops.length >= MAX_STOPS);
  const addStop = useTripDraft((state) => state.addStop);
  const isInTrip = useTripDraft(({ stops }) =>
    stops.some(
      (other) => other.placeId === stop.placeId && other.googlePlaceId === stop.googlePlaceId,
    ),
  );
  return (
    <View className="gap-3">
      {isInTrip ? (
        <PrimaryButton
          label={t('place.openTrip')}
          icon={TripsIcon}
          onPress={() => router.navigate('/trips')}
        />
      ) : (
        <PrimaryButton
          label={t('place.addToTrip')}
          icon={SendIcon}
          isDisabled={isFull}
          onPress={() => addStop(stop)}
        />
      )}
      {isFull && !isInTrip ? (
        <Text className="text-center font-medium text-caption text-muted">
          {t('place.tripFull')}
        </Text>
      ) : null}
      <PrimaryButton
        label={t('place.directions')}
        icon={DirectionsIcon}
        variant="secondary"
        onPress={() =>
          void Linking.openURL(googleMapsDirectionsUrl(stop.position, stop.googlePlaceId))
        }
      />
    </View>
  );
}
