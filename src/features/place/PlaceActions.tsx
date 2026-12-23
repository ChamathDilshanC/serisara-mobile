/**
 * @file PlaceActions.tsx
 * @description The two buttons below a place: add it to the trip, and get directions.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-23
 * @module features/place/PlaceActions
 */
import { useRouter } from 'expo-router';
import { Text, View } from 'react-native';

import { LinkNotice } from '@/components/LinkNotice';
import { DirectionsIcon, PrimaryButton, SendIcon, TripsIcon } from '@/components/ui';
import { useTranslation } from '@/lib/i18n';
import { useUserPosition } from '@/lib/location';
import { googleMapsLinks } from '@/lib/navigation';
import { useOpenLink } from '@/lib/useOpenLink';
import { useRouteRequest } from '@/stores/routeRequest';
import { isSamePlace, MAX_STOPS, type NewStop, useTripDraft } from '@/stores/tripDraft';

export function PlaceActions({ stop }: { stop: NewStop }) {
  const { t } = useTranslation();
  const router = useRouter();
  const { position, ask } = useUserPosition();
  const { open, isFailed } = useOpenLink();
  const setRequest = useRouteRequest((state) => state.setRequest);
  const isFull = useTripDraft(({ stops }) => stops.length >= MAX_STOPS);
  const addStop = useTripDraft((state) => state.addStop);
  const isInTrip = useTripDraft(({ stops }) => stops.some((other) => isSamePlace(other, stop)));

  const showDirections = async () => {
    const from = position ?? (await ask());
    if (!from) {
      // Google Maps finds the start by itself.
      await open(...googleMapsLinks([stop]));
      return;
    }
    const here = {
      name: t('trip.myLocation'),
      placeId: null,
      position: from,
      isUserPosition: true,
    };
    setRequest({
      stops: [
        { label: null, dwellMinutes: 0, ...here, key: 'from' },
        { label: null, ...stop, dwellMinutes: 0, key: 'to' },
      ],
      travelMode: 'DRIVE',
      departAt: null,
      isBestOrder: false,
      isDraft: false,
    });
    router.push('/route');
  };

  return (
    <View className="gap-3">
      {isInTrip ? (
        <PrimaryButton
          label={t('place.openTrip')}
          icon={TripsIcon}
          // Closes the search on the way if the planner is already open below it.
          onPress={() => router.dismissTo('/trip')}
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
        <Text className="text-center font-medium text-caption text-on-surface-variant">
          {t('place.tripFull')}
        </Text>
      ) : null}
      <PrimaryButton
        label={t('place.directions')}
        icon={DirectionsIcon}
        variant="secondary"
        onPress={() => void showDirections()}
      />
      {isFailed ? <LinkNotice /> : null}
    </View>
  );
}
