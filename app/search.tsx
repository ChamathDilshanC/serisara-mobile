/**
 * @file search.tsx
 * @description Search for our own places and places from Google, with filters.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-17
 * @module app/search
 */
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BackIcon, IconCircleButton, SearchBar } from '@/components/ui';
import { FilterSheet, SearchResults, useRecents } from '@/features/search';
import { useTranslation } from '@/lib/i18n';
import { FALLBACK_POSITION, useUserPosition } from '@/lib/location';
import { useGoBack } from '@/lib/useGoBack';
import { hasActiveFilters, useFilters } from '@/stores/filters';

export default function SearchScreen() {
  const { filters } = useLocalSearchParams<{ filters?: string }>();
  const { t } = useTranslation();
  const router = useRouter();
  const goBack = useGoBack();
  const { top } = useSafeAreaInsets();
  const { status, position } = useUserPosition();
  const [text, setText] = useState('');
  const [isSheetOpen, setIsSheetOpen] = useState(filters === 'open');
  const isFiltered = useFilters(hasActiveFilters);
  const addRecent = useRecents((state) => state.add);

  const openPlace = useCallback((id: string) => router.push(`/places/${id}`), [router]);

  return (
    <View className="flex-1 bg-surface" style={{ paddingTop: top + 16 }}>
      <View className="flex-row items-center gap-3 px-screen pb-4">
        <IconCircleButton tone="plain" icon={BackIcon} label={t('common.back')} onPress={goBack} />
        <View className="flex-1">
          <SearchBar
            placeholder={t('home.search')}
            value={text}
            onChangeText={setText}
            onSubmit={() => {
              if (text.trim()) addRecent({ type: 'query', text: text.trim() });
            }}
            filterLabel={t(isFiltered ? 'filters.active' : 'filters.title')}
            hasActiveFilters={isFiltered}
            onFilter={() => setIsSheetOpen(true)}
          />
        </View>
      </View>
      <SearchResults
        text={text}
        onChangeText={setText}
        center={position ?? (status === 'loading' ? null : FALLBACK_POSITION)}
        isUserPosition={position !== null}
        onOpenPlace={openPlace}
        onOpenSuggestion={(id, session) =>
          router.push({ pathname: '/places/google/[id]', params: { id, session } })
        }
      />
      <FilterSheet isOpen={isSheetOpen} onClose={() => setIsSheetOpen(false)} />
    </View>
  );
}
