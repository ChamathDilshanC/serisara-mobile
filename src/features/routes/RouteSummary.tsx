/**
 * @file RouteSummary.tsx
 * @description Time and distance of the whole trip, marked as an estimate.
 * @author ChamathDilshanC
 * @created 2026-12-21
 * @lastModified 2026-12-23
 * @module features/routes/RouteSummary
 */
import { Text, View } from 'react-native';

import { formatDistance, formatDuration } from '@/lib/format';
import { useTranslation } from '@/lib/i18n';
import { shadow } from '@/theme/tokens';

import type { Route } from './useRoutes';

export function RouteSummary({ route }: { route: Route }) {
  const { t } = useTranslation();
  return (
    <View
      accessible
      style={shadow}
      className="gap-1 rounded-card border border-outline-variant bg-surface-container-low p-4"
    >
      <Text className="font-heading text-heading text-on-surface">
        {`${formatDuration(route.duration_s, t)} · ${formatDistance(route.distance_m, t)}`}
      </Text>
      <Text className="font-medium text-caption text-on-surface-variant">
        {t('route.estimate')}
      </Text>
    </View>
  );
}
