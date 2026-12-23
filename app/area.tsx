/**
 * @file area.tsx
 * @description Choosing the area of the Explore tab: the surroundings of the user or a town.
 * @author ChamathDilshanC
 * @created 2026-12-21
 * @lastModified 2026-12-23
 * @module app/area
 */
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  Backdrop,
  BackIcon,
  IconCircleButton,
  ListRow,
  LocateIcon,
  SearchBar,
  SectionHeader,
  Skeleton,
} from '@/components/ui';
import { categoryIcon } from '@/features/discover';
import { MIN_QUERY_LENGTH, SuggestionList, useSuggestions } from '@/features/search';
import { useTranslation } from '@/lib/i18n';
import { useUserPosition } from '@/lib/location';
import { useGoBack } from '@/lib/useGoBack';
import { type Area, useExploreSearch } from '@/stores/exploreSearch';

export default function AreaScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const goBack = useGoBack();
  const { top, bottom } = useSafeAreaInsets();
  const { status, position, ask } = useUserPosition();
  const [text, setText] = useState('');
  const change = useExploreSearch((state) => state.change);
  const found = useSuggestions(text, position);
  const isSearching = text.trim().length >= MIN_QUERY_LENGTH;
  const isEmpty =
    isSearching &&
    !found.isWaiting &&
    !found.isForbidden &&
    !found.error &&
    !found.ownPlaces?.length &&
    !found.suggestions?.length;

  const choose = (area: Area | null) => {
    change({ area });
    // Also right if this screen was opened by a link.
    router.dismissTo('/explore');
  };
  const chooseSurroundings = async () => {
    if (position ?? (await ask())) choose(null);
  };

  return (
    <View className="flex-1" style={{ paddingTop: top + 16 }}>
      <Backdrop />
      <View className="flex-row items-center gap-3 px-screen pb-4">
        <IconCircleButton tone="plain" icon={BackIcon} label={t('common.back')} onPress={goBack} />
        <View className="flex-1">
          <SearchBar placeholder={t('explore.searchArea')} value={text} onChangeText={setText} />
        </View>
      </View>
      <ScrollView
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        contentContainerClassName="gap-3 px-screen"
        contentContainerStyle={{ paddingBottom: bottom + 24 }}
      >
        <ListRow
          icon={LocateIcon}
          title={t('trip.myLocation')}
          details={
            status === 'outside'
              ? t('explore.noArea.outside')
              : status === 'blocked'
                ? t('location.settings')
                : undefined
          }
          onPress={() => void chooseSurroundings()}
        />
        {isSearching && found.isWaiting ? (
          <View accessible accessibilityLabel={t('common.loading')} aria-busy className="gap-3">
            <Skeleton className="h-16 rounded-panel" />
            <Skeleton className="h-16 rounded-panel" />
          </View>
        ) : null}
        {isSearching && found.ownPlaces?.length ? (
          <View className="gap-3">
            <SectionHeader title={t('search.ours')} />
            {found.ownPlaces.map(({ id, name, category, district, lat, lng }) => (
              <ListRow
                key={id}
                icon={categoryIcon(category)}
                title={name}
                details={district ?? undefined}
                onPress={() => choose({ name, position: { lat, lng } })}
              />
            ))}
          </View>
        ) : null}
        {isSearching || found.isForbidden ? (
          <SuggestionList
            suggestions={isSearching ? (found.suggestions ?? []) : []}
            isForbidden={found.isForbidden}
            error={found.error}
            onRetry={found.refetch}
            onSelect={({ main_text: name, lat, lng }) => choose({ name, position: { lat, lng } })}
          />
        ) : null}
        {isEmpty ? (
          <Text className="font-body text-body text-on-surface-variant">
            {t('search.nothing.text')}
          </Text>
        ) : null}
      </ScrollView>
    </View>
  );
}
