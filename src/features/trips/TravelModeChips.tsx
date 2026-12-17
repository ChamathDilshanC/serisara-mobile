/**
 * @file TravelModeChips.tsx
 * @description Choice of the vehicle.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-17
 * @module features/trips/TravelModeChips
 */
import { ScrollView } from 'react-native';

import { FilterChip } from '@/components/ui';
import { useTranslation } from '@/lib/i18n';
import type { TravelMode } from '@/stores/tripDraft';

const MODES: TravelMode[] = ['DRIVE', 'TWO_WHEELER', 'BICYCLE', 'WALK'];

interface TravelModeChipsProps {
  value: TravelMode;
  onChange: (mode: TravelMode) => void;
}

export function TravelModeChips({ value, onChange }: TravelModeChipsProps) {
  const { t } = useTranslation();
  return (
    <ScrollView
      horizontal
      accessibilityRole="radiogroup"
      showsHorizontalScrollIndicator={false}
      contentContainerClassName="gap-3 px-screen py-3"
    >
      {MODES.map((mode) => (
        <FilterChip
          key={mode}
          label={t(`trip.modes.${mode}`)}
          isSelected={mode === value}
          onPress={() => onChange(mode)}
        />
      ))}
    </ScrollView>
  );
}
