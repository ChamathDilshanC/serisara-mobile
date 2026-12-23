/**
 * @file ExploreCard.tsx
 * @description A place in the list of the Explore tab.
 * @author ChamathDilshanC
 * @created 2026-12-21
 * @lastModified 2026-12-23
 * @module features/explore/ExploreCard
 */
import { memo } from 'react';
import { Pressable, Text, View } from 'react-native';

import { FadeIn, IconCircleButton, Photo, PlusIcon } from '@/components/ui';
import { categoryIcon, categoryName } from '@/features/discover';
import { describeSummary, WeatherBadge } from '@/features/weather';
import type { Schemas } from '@/lib/api';
import { formatDistance } from '@/lib/format';
import { useTranslation } from '@/lib/i18n';
import { colors } from '@/theme/tokens';

import type { ExploreItem } from './items';

interface ExploreCardProps {
  item: ExploreItem;
  /** Undefined while it loads, null without a forecast. */
  summary: Schemas['WeatherSummary'] | null | undefined;
  onOpen: (item: ExploreItem) => void;
  onAdd: (item: ExploreItem) => void;
}

const ICON_SIZE = 28;

export const ExploreCard = memo(function ExploreCard({
  item,
  summary,
  onOpen,
  onAdd,
}: ExploreCardProps) {
  const { t } = useTranslation();
  const { name, category, distance_m } = item.place;
  const CategoryIcon = categoryIcon(category);
  const kind = categoryName(category, t);
  const distance = formatDistance(distance_m, t);
  const isGem = item.isOwn && item.place.is_hidden_gem;
  const photoUrl = item.isOwn ? item.place.photo_url : null;
  return (
    <FadeIn>
      <View className="flex-row items-center gap-3 rounded-card border border-outline-variant bg-surface-container-low p-3">
        {/* The button beside it is not inside, because screen readers cannot reach nested ones. */}
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={[
            name,
            kind,
            isGem ? t('place.details.hiddenGem') : null,
            distance,
            summary ? describeSummary(summary, t) : null,
          ]
            .filter(Boolean)
            .join(', ')}
          onPress={() => onOpen(item)}
          className="flex-1 flex-row items-center gap-3 active:opacity-70"
        >
          <View className="h-[72px] w-[72px] items-center justify-center overflow-hidden rounded-panel bg-surface-container-low">
            {photoUrl ? (
              <Photo url={photoUrl} />
            ) : (
              <CategoryIcon color={colors.primary} size={ICON_SIZE} />
            )}
          </View>
          <View className="flex-1 gap-1">
            <Text numberOfLines={2} className="font-label text-label text-on-surface">
              {name}
            </Text>
            <Text className="font-medium text-caption text-on-surface-variant">
              {isGem ? `${kind} · ${t('place.details.hiddenGem')}` : kind}
            </Text>
            <View className="min-h-[32px] flex-row flex-wrap items-center gap-x-4">
              <Text className="font-label text-caption text-on-surface">{distance}</Text>
              {summary ? <WeatherBadge summary={summary} /> : null}
            </View>
          </View>
        </Pressable>
        <IconCircleButton
          tone="plain"
          icon={PlusIcon}
          label={t('explore.add', { name })}
          onPress={() => onAdd(item)}
        />
      </View>
    </FadeIn>
  );
});
