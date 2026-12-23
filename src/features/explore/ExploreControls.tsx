/**
 * @file ExploreControls.tsx
 * @description Area, distance, kind of place and order of the Explore tab.
 * @author ChamathDilshanC
 * @created 2026-12-21
 * @lastModified 2026-12-23
 * @module features/explore/ExploreControls
 */
import { useRouter } from 'expo-router';
import { Pressable, ScrollView, Text, View } from 'react-native';

import { FilterChip, ForwardIcon, PinIcon, SegmentedControl } from '@/components/ui';
import { categoryIcon } from '@/features/discover';
import { formatDistance } from '@/lib/format';
import { useTranslation } from '@/lib/i18n';
import { type ExploreCategory, type ExploreRadius, useExploreSearch } from '@/stores/exploreSearch';
import { colors, shadow } from '@/theme/tokens';

const RADII: ExploreRadius[] = [5, 10, 25, 50];
const CATEGORIES: ExploreCategory[] = [
  'attraction',
  'nature',
  'waterfall',
  'beach',
  'temple',
  'heritage',
  'viewpoint',
  'hike',
];
const ICON_SIZE = 22;

/** Shows the area and opens the screen that changes it. */
export function AreaField({ name }: { name: string }) {
  const { t } = useTranslation();
  const router = useRouter();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={t('explore.changeArea', { name })}
      onPress={() => router.push('/area')}
      style={shadow}
      className="min-h-[56px] flex-row items-center gap-3 rounded-pill border border-outline-variant bg-surface-container-low px-5 py-2 active:opacity-70"
    >
      <PinIcon color={colors.primary} size={ICON_SIZE} />
      <Text numberOfLines={1} className="flex-1 font-label text-label text-on-surface">
        {name}
      </Text>
      <ForwardIcon color={colors['on-surface-variant']} size={ICON_SIZE} />
    </Pressable>
  );
}

export function ExploreControls() {
  const { t } = useTranslation();
  const { radius, category, change } = useExploreSearch();
  return (
    <View>
      <View className="px-screen">
        <SegmentedControl
          label={t('filters.distance')}
          value={radius}
          onChange={(value) => change({ radius: value })}
          options={RADII.map((value) => ({ value, label: formatDistance(value * 1000, t) }))}
        />
      </View>
      <ScrollView
        horizontal
        accessibilityRole="radiogroup"
        accessibilityLabel={t('filters.category')}
        showsHorizontalScrollIndicator={false}
        // The vertical space is for the shadow, which the list would cut off.
        contentContainerClassName="gap-3 px-screen py-4"
      >
        <FilterChip
          label={t('filters.all')}
          isSelected={category === null}
          onPress={() => change({ category: null })}
        />
        {CATEGORIES.map((slug) => (
          <FilterChip
            key={slug}
            icon={categoryIcon(slug)}
            label={t(`categories.${slug}`)}
            isSelected={category === slug}
            onPress={() => change({ category: slug })}
          />
        ))}
      </ScrollView>
    </View>
  );
}
