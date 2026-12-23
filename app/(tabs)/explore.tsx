/**
 * @file explore.tsx
 * @description Explore tab: places around the user or another area, with the weather.
 * @author ChamathDilshanC
 * @created 2026-12-21
 * @lastModified 2026-12-23
 * @module app/(tabs)/explore
 */
import { useRouter } from 'expo-router';
import { Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ApiErrorState } from '@/components/ApiErrorState';
import {
  Backdrop,
  EmptyState,
  LocateIcon,
  OfflineIcon,
  PinIcon,
  PrimaryButton,
  SearchIcon,
  Skeleton,
} from '@/components/ui';
import {
  AreaField,
  ExploreControls,
  ExploreList,
  type ExploreResult,
  formatSavedAt,
  isWeatherUsable,
  type Search,
  useExplore,
} from '@/features/explore';
import { categoryName } from '@/features/discover';
import { useWeather, WeatherCard } from '@/features/weather';
import { formatDistance } from '@/lib/format';
import { useTranslation } from '@/lib/i18n';
import { useUserPosition } from '@/lib/location';
import { useExploreSearch } from '@/stores/exploreSearch';

function Loading() {
  const { t } = useTranslation();
  return (
    <View accessible accessibilityLabel={t('common.loading')} aria-busy className="gap-3 px-screen">
      {[0, 1, 2, 3].map((index) => (
        <Skeleton key={index} className="h-[110px] rounded-panel" />
      ))}
    </View>
  );
}

export default function ExploreScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const { top } = useSafeAreaInsets();
  const { area, radius, category } = useExploreSearch();
  const location = useUserPosition();
  const position = area?.position ?? location.position;
  const search: Search | null = position && {
    areaName: area?.name ?? null,
    position,
    radius,
    category,
  };
  const explore = useExplore(search);
  const { last } = explore;
  const { data: weather } = useWeather(explore.isOffline ? null : position);
  const nameOf = (areaName: string | null) => areaName ?? t('trip.myLocation');

  let result: ExploreResult | null = null;
  if (last) {
    result = {
      search: last,
      answer: last.answer,
      answeredAt: last.savedAt,
      weather: last.weather,
      storedSummaries: isWeatherUsable(last) ? last.summaries : {},
    };
  } else if (search && explore.answer) {
    result = {
      search,
      answer: explore.answer,
      answeredAt: explore.answeredAt,
      weather: weather ?? null,
      storedSummaries: null,
    };
  }

  let placeholder = <Loading />;
  if (explore.isOffline) {
    if (!explore.isLoading) {
      placeholder = (
        <EmptyState
          icon={OfflineIcon}
          title={t('errors.network.title')}
          text={t('explore.offline')}
          action={{ label: t('common.retry'), onPress: () => void explore.refetch() }}
        />
      );
    }
  } else if (!search && location.status !== 'loading') {
    // Centred in the free space, like every other empty screen.
    placeholder = (
      <View className="flex-1 justify-center pb-8">
        <EmptyState
          icon={PinIcon}
          title={t('explore.noArea.title')}
          text={t(location.status === 'outside' ? 'explore.noArea.outside' : 'explore.noArea.text')}
        />
        <View className="gap-3 px-screen">
          {location.status === 'outside' ? null : (
            <PrimaryButton
              icon={LocateIcon}
              label={t(location.status === 'blocked' ? 'location.settings' : 'location.use')}
              onPress={() => void location.ask()}
            />
          )}
          <PrimaryButton
            variant="secondary"
            icon={SearchIcon}
            label={t('explore.chooseArea')}
            onPress={() => router.push('/area')}
          />
        </View>
      </View>
    );
  } else if (explore.error && !explore.isLoading) {
    placeholder = <ApiErrorState error={explore.error} onRetry={() => void explore.refetch()} />;
  }

  return (
    <View className="flex-1">
      <Backdrop />
      <ExploreList
        result={result}
        placeholder={placeholder}
        paddingTop={top + 24}
        onRetry={() => void explore.refetch()}
        header={
          <>
            <View className="gap-4 px-screen pb-4">
              <Text accessibilityRole="header" className="font-title text-title text-on-surface">
                {t('explore.title')}
              </Text>
              {last ? (
                <View
                  accessible
                  className="gap-1 rounded-card border border-outline-variant bg-surface-container-low p-4"
                >
                  <Text className="font-label text-label text-on-surface">
                    {t('explore.savedAt', { time: formatSavedAt(last.savedAt) })}
                  </Text>
                  <Text className="font-medium text-caption text-on-surface-variant">
                    {[
                      nameOf(last.areaName),
                      formatDistance(last.radius * 1000, t),
                      last.category ? categoryName(last.category, t) : null,
                    ]
                      .filter(Boolean)
                      .join(' · ')}
                  </Text>
                </View>
              ) : search && !explore.isOffline ? (
                <AreaField name={nameOf(search.areaName)} />
              ) : null}
            </View>
            {search && !explore.isOffline ? <ExploreControls /> : null}
            {result && (!last || (last.weather && isWeatherUsable(last))) ? (
              <View className="px-screen pb-4">
                <WeatherCard
                  title={nameOf(result.search.areaName)}
                  position={result.search.position}
                  stored={result.weather}
                />
              </View>
            ) : null}
          </>
        }
      />
    </View>
  );
}
