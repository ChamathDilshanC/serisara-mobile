/**
 * @file ExploreList.tsx
 * @description The places of one answer in the chosen order, with their weather.
 * @author ChamathDilshanC
 * @created 2026-12-21
 * @lastModified 2026-12-23
 * @module features/explore/ExploreList
 */
import { useRouter } from 'expo-router';
import { type ReactElement, type ReactNode, useCallback, useMemo, useState } from 'react';
import { FlatList, Text, View } from 'react-native';

import { EmptyState, SearchIcon, SectionHeader, TextTabs } from '@/components/ui';
import { useRememberPlace } from '@/features/place';
import { AddToTripSheet } from '@/features/trips';
import { useWeatherSummaries } from '@/features/weather';
import type { Schemas } from '@/lib/api';
import { useTranslation } from '@/lib/i18n';
import type { LastExplore } from '@/lib/offline';
import type { NewStop } from '@/stores/tripDraft';

import { ExploreCard } from './ExploreCard';
import { ExploreFooter } from './ExploreFooter';
import { type ExploreItem, type Sort, SORTS, toItems } from './items';
import { type Search, useKeepLast } from './useExplore';

export interface ExploreResult {
  search: Search;
  answer: Schemas['ExploreResponse'];
  answeredAt: number;
  weather: Schemas['Weather'] | null;
  /** Weather that is on the device. Null if the answer is new. */
  storedSummaries: LastExplore['summaries'] | null;
}

interface ExploreListProps {
  /** Null while there is none. */
  result: ExploreResult | null;
  /** Shown instead of a result. */
  placeholder: ReactElement;
  header: ReactNode;
  paddingTop: number;
  onRetry: () => void;
}

/** One request of the weather covers as many places. */
const PAGE = 20;

const NO_ITEMS: ExploreItem[] = [];
const keyOf = (item: ExploreItem) => item.key;
const Gap = () => <View className="h-3" />;

const toStop = ({ isOwn, place }: ExploreItem): NewStop => ({
  name: place.name,
  position: { lat: place.lat, lng: place.lng },
  placeId: isOwn ? place.id : null,
  ...(isOwn && place.visit_minutes ? { dwellMinutes: place.visit_minutes } : {}),
});

export function ExploreList({
  result,
  placeholder,
  header,
  paddingTop,
  onRetry,
}: ExploreListProps) {
  const { t } = useTranslation();
  const router = useRouter();
  const remember = useRememberPlace();
  const [sort, setSort] = useState<Sort>('distance');
  const [paging, setPaging] = useState({ answer: result?.answer, pages: 1 });
  const [chosen, setChosen] = useState<NewStop | null>(null);

  const answer = result?.answer;
  const items = useMemo(() => (answer ? toItems(answer, sort) : NO_ITEMS), [answer, sort]);
  // Another answer starts with its first page again.
  const pages = paging.answer === answer ? paging.pages : 1;
  const shown = items.slice(0, pages * PAGE);
  // Without the headings, our places further away would look like a wrong order.
  const hasBoth = items[0]?.isOwn === true && items.at(-1)?.isOwn === false;
  const stored = result?.storedSummaries ?? null;
  const { summaryOf, summaries } = useWeatherSummaries(
    shown.map(({ place }) => place),
    stored,
  );
  useKeepLast(
    result && !stored
      ? {
          ...result.search,
          answer: result.answer,
          weather: result.weather,
          summaries,
          savedAt: result.answeredAt,
        }
      : null,
  );

  const open = useCallback(
    (item: ExploreItem) => {
      if (item.isOwn) {
        router.push(`/places/${item.place.id}`);
        return;
      }
      const { provider_place_id: id, name, lat, lng } = item.place;
      remember({ provider_place_id: id, name, lat, lng, address: null, types: [] });
      router.push({ pathname: '/places/found/[id]', params: { id } });
    },
    [remember, router],
  );
  const add = useCallback((item: ExploreItem) => setChosen(toStop(item)), []);

  return (
    <>
      <FlatList
        data={shown}
        keyExtractor={keyOf}
        renderItem={({ item, index }) => (
          <View className="px-screen">
            {hasBoth && shown[index - 1]?.isOwn !== item.isOwn ? (
              <SectionHeader title={t(item.isOwn ? 'search.ours' : 'search.more')} />
            ) : null}
            <ExploreCard item={item} summary={summaryOf(item.place)} onOpen={open} onAdd={add} />
          </View>
        )}
        ItemSeparatorComponent={Gap}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingTop }}
        contentContainerClassName="grow pb-8"
        ListHeaderComponent={
          <>
            {header}
            {items.length > 1 ? (
              <View className="px-screen pb-4">
                <TextTabs
                  tabs={SORTS.map((key) => ({ key, label: t(`explore.sorts.${key}`) }))}
                  value={sort}
                  onChange={setSort}
                />
                <Text className="font-medium text-caption text-on-surface-variant">
                  {t('explore.straight')}
                </Text>
              </View>
            ) : null}
          </>
        }
        ListEmptyComponent={
          result ? (
            <EmptyState
              icon={SearchIcon}
              title={t('explore.empty.title')}
              text={t('explore.empty.text')}
            />
          ) : (
            placeholder
          )
        }
        ListFooterComponent={
          result ? (
            <ExploreFooter
              search={result.search}
              answer={result.answer}
              onMore={
                items.length > shown.length ? () => setPaging({ answer, pages: pages + 1 }) : null
              }
              onRetry={onRetry}
              isOffline={stored !== null}
            />
          ) : undefined
        }
      />
      {chosen ? <AddToTripSheet stop={chosen} onClose={() => setChosen(null)} /> : null}
    </>
  );
}
