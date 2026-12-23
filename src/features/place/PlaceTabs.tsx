/**
 * @file PlaceTabs.tsx
 * @description Overview, facts and tips of one of our places.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-23
 * @module features/place/PlaceTabs
 */
import type { TFunction } from 'i18next';
import { useState } from 'react';
import { Text, View } from 'react-native';

import {
  ClockIcon,
  ExpandableText,
  StarIcon,
  StatChip,
  type StatChipProps,
  TextTabs,
} from '@/components/ui';
import { categoryIcon, categoryName } from '@/features/discover';
import { formatDuration } from '@/lib/format';
import { useTranslation } from '@/lib/i18n';

import type { Place } from './queries';

type Tab = 'overview' | 'details' | 'tips';
const TABS: Tab[] = ['overview', 'details', 'tips'];

/** The facts of the overview. A weather chip could be added here; see the design system. */
function statsOf(place: Place, t: TFunction): StatChipProps[] {
  const stats: StatChipProps[] = [];
  if (place.visit_minutes !== null) {
    const time = formatDuration(place.visit_minutes * 60, t);
    stats.push({ icon: ClockIcon, text: time, label: t('place.visitTime', { time }) });
  }
  const name = categoryName(place.category, t);
  stats.push({
    icon: categoryIcon(place.category),
    text: name,
    label: t('place.category', { name }),
  });
  if (place.rating !== null) {
    const value = place.rating.toFixed(1);
    stats.push({ icon: StarIcon, text: value, label: t('discover.rating', { value }) });
  }
  return stats;
}

function Overview({ place }: { place: Place }) {
  const { t } = useTranslation();
  return (
    <View className="gap-6">
      <View className="flex-row flex-wrap justify-between gap-4">
        {statsOf(place, t).map((stat) => (
          <StatChip key={stat.label} {...stat} />
        ))}
      </View>
      <ExpandableText
        text={place.description ?? t('place.noDescription')}
        moreLabel={t('common.readMore')}
        lessLabel={t('common.readLess')}
      />
    </View>
  );
}

function Details({ place }: { place: Place }) {
  const { t } = useTranslation();
  const rows: [string, string | null][] = [
    [t('place.details.district'), place.district],
    [t('place.details.category'), categoryName(place.category, t)],
    [
      t('place.details.visitTime'),
      place.visit_minutes === null ? null : formatDuration(place.visit_minutes * 60, t),
    ],
    [t('place.details.reviews'), String(place.reviews_count)],
    [t('place.details.hiddenGem'), place.is_hidden_gem ? t('place.yes') : null],
    [t('place.details.position'), `${place.lat.toFixed(4)}, ${place.lng.toFixed(4)}`],
  ];
  return (
    <View>
      {rows.map(([name, value]) =>
        value === null ? null : (
          <View
            key={name}
            accessible
            className="min-h-touch flex-row flex-wrap items-center gap-x-4 border-b border-outline-variant py-2"
          >
            <Text className="font-body text-body text-on-surface-variant">{name}</Text>
            <Text className="ml-auto text-right font-label text-label text-on-surface">
              {value}
            </Text>
          </View>
        ),
      )}
    </View>
  );
}

function Tips({ place }: { place: Place }) {
  const { t } = useTranslation();
  if (place.tips.length === 0) {
    return <Text className="font-body text-body text-on-surface-variant">{t('place.noTips')}</Text>;
  }
  return (
    <View className="gap-3">
      {place.tips.map((tip) => (
        <View key={tip.body} accessible className="gap-1 rounded-panel bg-surface-container p-4">
          <Text className="font-body text-body text-on-surface">{tip.body}</Text>
          <Text className="font-medium text-caption text-on-surface-variant">
            {t('place.upvotes', { count: tip.upvotes })}
          </Text>
        </View>
      ))}
    </View>
  );
}

const CONTENT = { overview: Overview, details: Details, tips: Tips };

export function PlaceTabs({ place }: { place: Place }) {
  const { t } = useTranslation();
  const [tab, setTab] = useState<Tab>('overview');
  const Content = CONTENT[tab];
  return (
    <View className="gap-4">
      <TextTabs
        tabs={TABS.map((key) => ({ key, label: t(`place.tabs.${key}`) }))}
        value={tab}
        onChange={setTab}
      />
      <Content place={place} />
    </View>
  );
}
