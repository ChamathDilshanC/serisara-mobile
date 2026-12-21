/**
 * @file SavedTripList.tsx
 * @description The saved trips of the user.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-21
 * @module features/trips/SavedTripList
 */
import { useRouter } from 'expo-router';
import { useCallback } from 'react';
import { FlatList, View } from 'react-native';

import { EmptyState, ListRow, Skeleton, TripsIcon } from '@/components/ui';
import { formatMoment } from '@/lib/format';
import { useTranslation } from '@/lib/i18n';
import { isUpcoming } from '@/stores/tripDraft';

import type { SavedTrip } from './savedTrips';
import { useSavedTrips } from './useSavedTrips';

const keyOf = (trip: SavedTrip) => trip.id;
const Gap = () => <View className="h-3" />;

export function SavedTripList() {
  const { t } = useTranslation();
  const router = useRouter();
  const { data } = useSavedTrips();

  const renderItem = useCallback(
    ({ item }: { item: SavedTrip }) => {
      const details = [
        t('trips.stops', { stops: item.stops.length }),
        t(`trip.modes.${item.travelMode}`),
        isUpcoming(item.departAt)
          ? t('trip.when.starts', { time: formatMoment(item.departAt, t) })
          : null,
        item.isRefused ? t('trips.refused') : item.isPending ? t('trips.pending') : null,
      ];
      return (
        <ListRow
          icon={TripsIcon}
          title={item.title}
          details={details.filter(Boolean).join(' · ')}
          onPress={() => router.push(`/trips/${item.id}`)}
        />
      );
    },
    [router, t],
  );

  if (!data) {
    return (
      <View accessible accessibilityLabel={t('common.loading')} className="gap-3 px-screen pt-6">
        <Skeleton className="h-20 rounded-panel" />
        <Skeleton className="h-20 rounded-panel" />
      </View>
    );
  }
  return (
    <FlatList
      data={data}
      keyExtractor={keyOf}
      renderItem={renderItem}
      ItemSeparatorComponent={Gap}
      contentContainerClassName="grow px-screen py-6"
      ListEmptyComponent={
        <View className="flex-1 justify-center">
          <EmptyState
            icon={TripsIcon}
            title={t('trips.empty.title')}
            text={t('trips.empty.text')}
          />
        </View>
      }
    />
  );
}
