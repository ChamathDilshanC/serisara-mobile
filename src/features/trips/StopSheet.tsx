/**
 * @file StopSheet.tsx
 * @description Changes one stop: own name, time spent there, position in the list, removal.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-17
 * @module features/trips/StopSheet
 */
import { View } from 'react-native';

import {
  ArrowDownIcon,
  ArrowUpIcon,
  BottomSheet,
  FilterChip,
  PrimaryButton,
  SectionHeader,
  TextField,
  TrashIcon,
} from '@/components/ui';
import { formatDuration } from '@/lib/format';
import { useTranslation } from '@/lib/i18n';
import { useTripDraft } from '@/stores/tripDraft';

interface StopSheetProps {
  /** Null closes the sheet. */
  stopKey: string | null;
  onClose: () => void;
}

const STAYS = [0, 15, 30, 60, 120, 180, 240];
const MAX_LABEL_LENGTH = 120;

export function StopSheet({ stopKey, onClose }: StopSheetProps) {
  const { t } = useTranslation();
  const { stops, changeStop, moveStop, removeStop } = useTripDraft();
  const index = stops.findIndex(({ key }) => key === stopKey);
  const stop = stops[index];
  if (!stop) return null;
  const isBetween = index > 0 && index < stops.length - 1;
  return (
    <BottomSheet isOpen title={stop.name} closeLabel={t('common.close')} onClose={onClose}>
      <View className="gap-5">
        <TextField
          label={t('trip.ownName')}
          hint={t('trip.ownNameHint')}
          // Starts empty on purpose: the place's name can belong to Google.
          value={stop.label ?? ''}
          maxLength={MAX_LABEL_LENGTH}
          onChangeText={(text) => changeStop(stop.key, { label: text.trimStart() || null })}
        />
        {isBetween ? (
          <View>
            <SectionHeader title={t('trip.stayHere')} />
            <View accessibilityRole="radiogroup" className="flex-row flex-wrap gap-3 pt-2">
              {STAYS.map((minutes) => (
                <FilterChip
                  key={minutes}
                  label={minutes === 0 ? t('trip.noStay') : formatDuration(minutes * 60, t)}
                  isSelected={stop.dwellMinutes === minutes}
                  onPress={() => changeStop(stop.key, { dwellMinutes: minutes })}
                />
              ))}
            </View>
          </View>
        ) : null}
        <View className="flex-row gap-3">
          <View className="flex-1">
            <PrimaryButton
              variant="secondary"
              icon={ArrowUpIcon}
              label={t('trip.moveUp')}
              isDisabled={index === 0}
              onPress={() => moveStop(index, index - 1)}
            />
          </View>
          <View className="flex-1">
            <PrimaryButton
              variant="secondary"
              icon={ArrowDownIcon}
              label={t('trip.moveDown')}
              isDisabled={index === stops.length - 1}
              onPress={() => moveStop(index, index + 1)}
            />
          </View>
        </View>
        <PrimaryButton
          variant="secondary"
          icon={TrashIcon}
          label={t('trip.remove')}
          onPress={() => {
            removeStop(stop.key);
            onClose();
          }}
        />
      </View>
    </BottomSheet>
  );
}
