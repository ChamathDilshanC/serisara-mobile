/**
 * @file [id].tsx
 * @description One saved trip: its stops, the way to its route and to the planner.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-17
 * @module app/trips/[id]
 */
import { Redirect, useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { GoogleMapsCredit } from '@/components/GoogleMapsCredit';
import {
  BackIcon,
  ConfirmSheet,
  DirectionsIcon,
  IconCircleButton,
  PrimaryButton,
  SectionHeader,
  Skeleton,
  TrashIcon,
} from '@/components/ui';
import { useDeleteTrip, useSavedTrips, useTripStops } from '@/features/trips';
import { formatDuration } from '@/lib/format';
import { useTranslation } from '@/lib/i18n';
import { useGoBack } from '@/lib/useGoBack';
import { useRouteRequest } from '@/stores/routeRequest';
import { useSession } from '@/stores/session';
import { toDraftStops, useTripDraft } from '@/stores/tripDraft';

export default function SavedTripScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { t } = useTranslation();
  const router = useRouter();
  const goBack = useGoBack();
  const { top, bottom } = useSafeAreaInsets();
  const status = useSession((state) => state.status);
  const { data } = useSavedTrips();
  const trip = data?.find((candidate) => candidate.id === id);
  const { names, stops, hasGoogleNames, isLoading, retry } = useTripStops(trip);
  const setRequest = useRouteRequest((state) => state.setRequest);
  const draft = useTripDraft();
  const [question, setQuestion] = useState<'delete' | 'replace' | null>(null);
  const remove = useDeleteTrip(goBack);

  // Opened by a link, or deleted on another device.
  if (status === 'guest' || (data && !trip)) return <Redirect href="/trips" />;

  const edit = () => {
    if (!trip || !stops) return;
    draft.load({ tripId: trip.id, title: trip.title, travelMode: trip.travelMode, stops });
    router.push('/trip');
  };

  return (
    <>
      <ScrollView contentContainerStyle={{ paddingTop: top + 16, paddingBottom: bottom + 24 }}>
        <View className="gap-6 px-screen">
          <View className="flex-row justify-between">
            <IconCircleButton
              tone="plain"
              icon={BackIcon}
              label={t('common.back')}
              onPress={goBack}
            />
            {trip ? (
              <IconCircleButton
                tone="plain"
                icon={TrashIcon}
                label={t('trips.delete')}
                onPress={() => setQuestion('delete')}
              />
            ) : null}
          </View>
          {trip ? (
            <>
              <View>
                <SectionHeader title={trip.title} />
                <Text className="font-medium text-caption text-muted">
                  {[
                    t(`trip.modes.${trip.travelMode}`),
                    trip.isRefused
                      ? t('trips.refused')
                      : trip.isPending
                        ? t('trips.pending')
                        : t('trips.synced'),
                  ].join(' · ')}
                </Text>
              </View>
              <View className="gap-2">
                {trip.stops.map((stop, index) => (
                  <View
                    // The list does not change while it is shown.
                    key={index}
                    accessible
                    className="min-h-[60px] flex-row items-center gap-4 rounded-panel bg-surface-soft px-4 py-3"
                  >
                    <Text className="font-label text-label text-muted">{index + 1}</Text>
                    <View className="flex-1">
                      <Text className="font-label text-label text-ink">{names[index]}</Text>
                      {stop.dwellMinutes > 0 && index > 0 && index < trip.stops.length - 1 ? (
                        <Text className="font-medium text-caption text-muted">
                          {t('trip.stay', { time: formatDuration(stop.dwellMinutes * 60, t) })}
                        </Text>
                      ) : null}
                    </View>
                  </View>
                ))}
                {hasGoogleNames ? <GoogleMapsCredit /> : null}
              </View>
              {stops || isLoading ? null : (
                <View className="gap-3">
                  <Text accessibilityRole="alert" className="font-body text-body text-muted">
                    {t('trips.needsConnection')}
                  </Text>
                  <PrimaryButton variant="secondary" label={t('common.retry')} onPress={retry} />
                </View>
              )}
              <View className="gap-3">
                <PrimaryButton
                  icon={DirectionsIcon}
                  label={t('trip.showRoute')}
                  isBusy={isLoading}
                  isDisabled={!stops || stops.length < 2}
                  onPress={() => {
                    if (!stops) return;
                    setRequest({
                      stops: toDraftStops(stops),
                      travelMode: trip.travelMode,
                      isBestOrder: false,
                      isDraft: false,
                    });
                    router.push('/route');
                  }}
                />
                <PrimaryButton
                  variant="secondary"
                  label={t('trips.edit')}
                  isDisabled={!stops}
                  onPress={() =>
                    draft.stops.length > 0 && draft.tripId !== trip.id
                      ? setQuestion('replace')
                      : edit()
                  }
                />
              </View>
            </>
          ) : (
            <View accessible accessibilityLabel={t('common.loading')} className="gap-3">
              <Skeleton className="h-8 w-48 rounded-tile" />
              <Skeleton className="h-16 rounded-panel" />
              <Skeleton className="h-16 rounded-panel" />
            </View>
          )}
        </View>
      </ScrollView>
      {question === 'delete' ? (
        <ConfirmSheet
          title={t('trips.deleteTitle')}
          text={t('trips.deleteText')}
          confirmLabel={t('trips.delete')}
          cancelLabel={t('common.cancel')}
          onConfirm={() => remove.mutate(id)}
          onClose={() => setQuestion(null)}
        />
      ) : null}
      {question === 'replace' ? (
        <ConfirmSheet
          title={t('trips.replaceTitle')}
          text={t('trips.replaceText')}
          confirmLabel={t('trips.replace')}
          cancelLabel={t('common.cancel')}
          onConfirm={edit}
          onClose={() => setQuestion(null)}
        />
      ) : null}
    </>
  );
}
