/**
 * @file SaveTripSheet.tsx
 * @description Panel that asks for the title and saves the planned trip.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-23
 * @module features/trips/SaveTripSheet
 */
import { useState } from 'react';
import { Text, View } from 'react-native';

import { BottomSheet, PrimaryButton, TextField } from '@/components/ui';
import { useTranslation } from '@/lib/i18n';
import { useTripDraft } from '@/stores/tripDraft';

import { useSaveTrip } from './useSavedTrips';

interface SaveTripSheetProps {
  onClose: () => void;
  onSaved: () => void;
}

const MAX_TITLE_LENGTH = 120;

export function SaveTripSheet({ onClose, onSaved }: SaveTripSheetProps) {
  const { t } = useTranslation();
  const { tripId, title, stops, travelMode, departAt } = useTripDraft();
  const [text, setText] = useState(title);
  const { mutate, isPending, isError } = useSaveTrip(onSaved);
  const submit = () => {
    if (text.trim()) mutate({ id: tripId, title: text.trim(), travelMode, departAt, stops });
  };
  return (
    <BottomSheet
      isOpen
      title={t(tripId ? 'trips.saveChanges' : 'trips.save')}
      closeLabel={t('common.close')}
      onClose={onClose}
    >
      <View className="gap-5 pb-2">
        <TextField
          label={t('trips.name')}
          value={text}
          onChangeText={setText}
          onSubmitEditing={submit}
          hint={t('trips.nameHint')}
          error={isError ? t('trips.saveFailed') : null}
          maxLength={MAX_TITLE_LENGTH}
        />
        <PrimaryButton
          label={t('common.save')}
          onPress={submit}
          isBusy={isPending}
          isDisabled={!text.trim()}
        />
        <Text className="text-center font-medium text-caption text-on-surface-variant">
          {t('trips.noRoutes')}
        </Text>
      </View>
    </BottomSheet>
  );
}
