/**
 * @file RouteCards.tsx
 * @description The routes to choose from, with time, distance and delay.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-17
 * @module features/routes/RouteCards
 */
import { Pressable, ScrollView, Text } from 'react-native';

import { formatDistance, formatDuration } from '@/lib/format';
import { useTranslation } from '@/lib/i18n';
import { shadow } from '@/theme/tokens';

import type { Route } from './useRoutes';

interface RouteCardsProps {
  routes: Route[];
  hasTraffic: boolean;
  selectedId: string;
  onSelect: (id: string) => void;
}

/** Shorter delays are noise. */
const MIN_DELAY_S = 60;

export function RouteCards({ routes, hasTraffic, selectedId, onSelect }: RouteCardsProps) {
  const { t } = useTranslation();
  const delayOf = (route: Route) => {
    if (!hasTraffic) return t('route.noTraffic');
    return route.traffic_delay_s >= MIN_DELAY_S
      ? t('route.delay', { time: formatDuration(route.traffic_delay_s, t) })
      : t('route.noDelay');
  };
  return (
    <ScrollView
      horizontal
      accessibilityRole="radiogroup"
      showsHorizontalScrollIndicator={false}
      contentContainerClassName="gap-4 px-screen pb-6 pt-2"
    >
      {routes.map((route) => {
        const isSelected = route.id === selectedId;
        const label = t(`route.labels.${route.label}`);
        const time = formatDuration(route.duration_s, t);
        const distance = formatDistance(route.distance_m, t);
        const delay = delayOf(route);
        const quiet = isSelected ? 'text-on-dark-muted' : 'text-muted';
        return (
          <Pressable
            key={route.id}
            accessibilityRole="radio"
            accessibilityLabel={[label, time, distance, delay].join(', ')}
            accessibilityState={{ checked: isSelected }}
            onPress={() => onSelect(route.id)}
            style={isSelected ? shadow : undefined}
            className={`min-w-[170px] gap-1 rounded-chip p-4 active:opacity-80 ${
              isSelected ? 'bg-ink' : 'bg-surface-soft'
            }`}
          >
            <Text className={`font-medium text-caption ${quiet}`}>{label}</Text>
            <Text className={`font-title text-heading ${isSelected ? 'text-on-dark' : 'text-ink'}`}>
              {time}
            </Text>
            <Text className={`font-medium text-caption ${quiet}`}>{distance}</Text>
            <Text className={`font-medium text-caption ${quiet}`}>{delay}</Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}
