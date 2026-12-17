/**
 * @file FilterChips.tsx
 * @description The row of chips that chooses which places are shown.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-17
 * @module features/discover/FilterChips
 */
import { ScrollView } from 'react-native';

import { FilterChip } from '@/components/ui';
import { useTranslation } from '@/lib/i18n';

import { DISCOVER_FILTERS, type DiscoverFilter } from './queries';

interface FilterChipsProps {
  value: DiscoverFilter;
  onChange: (filter: DiscoverFilter) => void;
}

export function FilterChips({ value, onChange }: FilterChipsProps) {
  const { t } = useTranslation();
  return (
    <ScrollView
      horizontal
      accessibilityRole="radiogroup"
      showsHorizontalScrollIndicator={false}
      // The vertical space is for the shadow, which the list would cut off.
      contentContainerClassName="gap-4 px-screen py-4"
    >
      {DISCOVER_FILTERS.map((filter) => (
        <FilterChip
          key={filter}
          label={t(`discover.filters.${filter}`)}
          isSelected={filter === value}
          onPress={() => onChange(filter)}
        />
      ))}
    </ScrollView>
  );
}
