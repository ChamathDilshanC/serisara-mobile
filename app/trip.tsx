/**
 * @file trip.tsx
 * @description Trip planner: stops in an order the user drags, the vehicle, and the way to the
 *   route.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-21
 * @module app/trip
 */
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  BackIcon,
  DirectionsIcon,
  IconCircleButton,
  LocateIcon,
  PlusIcon,
  PrimaryButton,
  SectionHeader,
  ToggleRow,
} from '@/components/ui';
import { SaveTripSheet, StopList, StopSheet, TravelModeChips } from '@/features/trips';
import { useTranslation } from '@/lib/i18n';
import { useUserPosition } from '@/lib/location';
import { useGoBack } from '@/lib/useGoBack';
import { useSession } from '@/stores/session';
import { useRouteRequest } from '@/stores/routeRequest';
import { MAX_STOPS, MIN_STOPS_FOR_ORDER, useTripDraft } from '@/stores/tripDraft';

export default function TripScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const goBack = useGoBack();
  const { top, bottom } = useSafeAreaInsets();
  const { position, ask } = useUserPosition();
  const draft = useTripDraft();
  const { stops, travelMode, isBestOrder } = draft;
  const setRequest = useRouteRequest((state) => state.setRequest);
  const [editedKey, setEditedKey] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const isMember = useSession((state) => state.status === 'member');
  const [isDragging, setIsDragging] = useState(false);
  const isFull = stops.length >= MAX_STOPS;
  const startsHere = stops[0]?.placeId === null && stops[0].googlePlaceId === null;

  const startFromHere = async () => {
    const found = position ?? (await ask());
    if (!found) return;
    draft.addStop(
      {
        name: t('trip.myLocation'),
        position: found,
        placeId: null,
        googlePlaceId: null,
        isUserPosition: true,
      },
      'start',
    );
  };

  const showRoute = () => {
    setRequest({ stops, travelMode, isBestOrder, isDraft: true });
    router.push('/route');
  };

  return (
    <>
      <ScrollView
        scrollEnabled={!isDragging}
        contentContainerStyle={{ paddingTop: top + 16, paddingBottom: bottom + 24 }}
      >
        <View className="gap-4 px-screen">
          <IconCircleButton
            tone="plain"
            icon={BackIcon}
            label={t('common.back')}
            onPress={goBack}
          />
          <SectionHeader
            title={t('trip.title')}
            action={stops.length > 0 ? { label: t('trip.clear'), onPress: draft.clear } : undefined}
          />
          {stops.length < 2 ? (
            <Text className="font-body text-body text-muted">{t('trip.empty')}</Text>
          ) : null}
          <StopList
            stops={stops}
            onMove={draft.moveStop}
            onEdit={setEditedKey}
            onDragging={setIsDragging}
          />
          {isFull ? (
            <Text className="font-medium text-caption text-muted">{t('trip.full')}</Text>
          ) : (
            <View className="gap-3">
              <PrimaryButton
                variant="secondary"
                icon={PlusIcon}
                label={t('trip.addStop')}
                onPress={() => router.push('/search')}
              />
              {startsHere ? null : (
                <PrimaryButton
                  variant="secondary"
                  icon={LocateIcon}
                  label={t('trip.fromHere')}
                  onPress={() => void startFromHere()}
                />
              )}
            </View>
          )}
        </View>
        <View className="px-screen pt-6">
          <SectionHeader title={t('trip.travelMode')} />
        </View>
        <TravelModeChips value={travelMode} onChange={draft.setTravelMode} />
        <View className="gap-6 px-screen pt-2">
          {stops.length >= MIN_STOPS_FOR_ORDER ? (
            <ToggleRow
              title={t('trip.bestOrder')}
              text={t('trip.bestOrderText')}
              isOn={isBestOrder}
              onChange={draft.setBestOrder}
            />
          ) : null}
          <PrimaryButton
            icon={DirectionsIcon}
            label={t('trip.showRoute')}
            isDisabled={stops.length < 2}
            onPress={showRoute}
          />
          <PrimaryButton
            variant="secondary"
            label={t(draft.tripId ? 'trips.saveChanges' : 'trips.save')}
            isDisabled={stops.length < 2}
            onPress={() => (isMember ? setIsSaving(true) : router.push('/sign-in'))}
          />
        </View>
      </ScrollView>
      {isSaving ? (
        <SaveTripSheet
          onClose={() => setIsSaving(false)}
          onSaved={() => {
            draft.clear();
            router.dismissTo('/trips');
          }}
        />
      ) : null}
      <StopSheet stopKey={editedKey} onClose={() => setEditedKey(null)} />
    </>
  );
}
