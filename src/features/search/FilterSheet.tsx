/**
 * @file FilterSheet.tsx
 * @description Category and distance for the list of our own places.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-17
 * @module features/search/FilterSheet
 */
import { View } from 'react-native';

import { BottomSheet, FilterChip, PrimaryButton, SectionHeader } from '@/components/ui';
import { CATEGORIES } from '@/features/discover';
import { formatDistance } from '@/lib/format';
import { useTranslation } from '@/lib/i18n';
import { DISTANCES, useFilters } from '@/stores/filters';

interface FilterSheetProps {
  isOpen: boolean;
  onClose: () => void;
}

export function FilterSheet({ isOpen, onClose }: FilterSheetProps) {
  const { t } = useTranslation();
  const { category, distance, change, reset } = useFilters();
  return (
    <BottomSheet
      isOpen={isOpen}
      title={t('filters.title')}
      closeLabel={t('common.close')}
      onClose={onClose}
    >
      <SectionHeader title={t('filters.category')} />
      <View accessibilityRole="radiogroup" className="flex-row flex-wrap gap-3 py-3">
        <FilterChip
          label={t('filters.all')}
          isSelected={category === null}
          onPress={() => change({ category: null })}
        />
        {CATEGORIES.map((slug) => (
          <FilterChip
            key={slug}
            label={t(`categories.${slug}`)}
            isSelected={category === slug}
            onPress={() => change({ category: slug })}
          />
        ))}
      </View>
      <SectionHeader title={t('filters.distance')} />
      <View accessibilityRole="radiogroup" className="flex-row flex-wrap gap-3 py-3">
        {DISTANCES.map((kilometres) => (
          <FilterChip
            key={kilometres}
            label={t('filters.upTo', { distance: formatDistance(kilometres * 1000, t) })}
            isSelected={distance === kilometres}
            onPress={() => change({ distance: kilometres })}
          />
        ))}
      </View>
      <View className="gap-3 pt-5">
        <PrimaryButton label={t('filters.show')} onPress={onClose} />
        <PrimaryButton variant="secondary" label={t('filters.reset')} onPress={reset} />
      </View>
    </BottomSheet>
  );
}
