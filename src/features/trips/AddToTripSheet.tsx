/**
 * @file AddToTripSheet.tsx
 * @description Asks which trip a place goes into: the planned one, a saved one or a new one.
 * @author ChamathDilshanC
 * @created 2026-12-21
 * @lastModified 2026-12-23
 * @module features/trips/AddToTripSheet
 */
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Text, View } from 'react-native';

import {
  BottomSheet,
  ListRow,
  PlusIcon,
  PrimaryButton,
  SectionHeader,
  SendIcon,
  TripsIcon,
} from '@/components/ui';
import { useTranslation } from '@/lib/i18n';
import { useAnnouncement } from '@/lib/useAnnouncement';
import { isSamePlace, MAX_STOPS, type NewStop, useTripDraft } from '@/stores/tripDraft';

import { type SavedTrip, toNewStop } from './savedTrips';
import { useSavedTrips } from './useSavedTrips';

interface AddToTripSheetProps {
  stop: NewStop;
  onClose: () => void;
}

/** The trip that would replace the planned one. `new` is an empty one. */
type Target = SavedTrip | 'new';

/** Render it only while it is open. */
export function AddToTripSheet({ stop, onClose }: AddToTripSheetProps) {
  const { t } = useTranslation();
  const router = useRouter();
  const draft = useTripDraft();
  const { data: trips = [] } = useSavedTrips();
  const [question, setQuestion] = useState<Target | null>(null);
  const [isDone, setIsDone] = useState(false);
  const isPlanning = draft.stops.length > 0;
  const doneText = isDone ? t('addToTrip.done', { name: stop.name }) : null;
  useAnnouncement(doneText);

  const stateOf = (stops: Pick<NewStop, 'placeId' | 'position'>[]) =>
    stops.some((other) => isSamePlace(other, stop))
      ? t('addToTrip.already')
      : stops.length >= MAX_STOPS
        ? t('place.tripFull')
        : null;

  const addTo = (target: Target) => {
    if (target === 'new') draft.clear();
    else {
      draft.load({
        tripId: target.id,
        title: target.title,
        travelMode: target.travelMode,
        departAt: target.departAt,
        stops: target.stops.map(toNewStop),
      });
    }
    draft.addStop(stop);
    setQuestion(null);
    setIsDone(true);
  };
  const choose = (target: Target) => (isPlanning ? setQuestion(target) : addTo(target));

  const openTrip = () => {
    onClose();
    router.push('/trip');
  };

  const draftState = stateOf(draft.stops);
  const others = trips.filter(({ id }) => id !== draft.tripId);
  return (
    <BottomSheet
      isOpen
      title={question ? t('trips.replaceTitle') : t('place.addToTrip')}
      closeLabel={t('common.close')}
      onClose={onClose}
    >
      {isDone ? (
        <View className="gap-4 pb-2">
          <Text accessibilityLiveRegion="polite" className="font-body text-body text-on-surface">
            {doneText}
          </Text>
          {draft.tripId ? (
            <Text className="font-medium text-caption text-on-surface-variant">
              {t('addToTrip.saveNote')}
            </Text>
          ) : null}
          <PrimaryButton icon={TripsIcon} label={t('place.openTrip')} onPress={openTrip} />
          <PrimaryButton variant="secondary" label={t('addToTrip.keep')} onPress={onClose} />
        </View>
      ) : question ? (
        <View className="gap-4 pb-2">
          <Text className="font-body text-body text-on-surface-variant">
            {t('trips.replaceText')}
          </Text>
          <PrimaryButton label={t('trips.replace')} onPress={() => addTo(question)} />
          <PrimaryButton
            variant="secondary"
            label={t('common.cancel')}
            onPress={() => setQuestion(null)}
          />
        </View>
      ) : (
        <View className="gap-4 pb-2">
          <Text className="font-body text-body text-on-surface-variant">{stop.name}</Text>
          {isPlanning ? (
            draftState ? (
              <Text className="font-medium text-caption text-on-surface-variant">
                {t('addToTrip.planned')}: {draftState}
              </Text>
            ) : (
              <PrimaryButton
                icon={SendIcon}
                label={draft.title || t('addToTrip.planned')}
                onPress={() => {
                  draft.addStop(stop);
                  setIsDone(true);
                }}
              />
            )
          ) : null}
          <ListRow icon={PlusIcon} title={t('addToTrip.new')} onPress={() => choose('new')} />
          {others.length > 0 ? (
            <View className="gap-3">
              <SectionHeader title={t('addToTrip.saved')} />
              {others.map((trip) => {
                const state = stateOf(trip.stops);
                const stops = t('trips.stops', { stops: trip.stops.length });
                return state ? (
                  <View
                    key={trip.id}
                    accessible
                    className="rounded-panel bg-surface-container px-4 py-3"
                  >
                    <Text className="font-label text-label text-on-surface-variant">
                      {trip.title}
                    </Text>
                    <Text className="font-medium text-caption text-on-surface-variant">
                      {state}
                    </Text>
                  </View>
                ) : (
                  <ListRow
                    key={trip.id}
                    icon={TripsIcon}
                    title={trip.title}
                    details={stops}
                    onPress={() => choose(trip)}
                  />
                );
              })}
            </View>
          ) : null}
        </View>
      )}
    </BottomSheet>
  );
}
