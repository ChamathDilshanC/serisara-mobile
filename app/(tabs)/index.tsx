/**
 * @file index.tsx
 * @description Home: greeting, search, the weather where the user is, and a carousel of places
 *   around them, on a pale sky.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-23
 * @module app/(tabs)/index
 */
import { useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Avatar, Backdrop, PinIcon, SearchBar, SectionHeader } from '@/components/ui';
import {
  type DiscoverFilter,
  FilterChips,
  LocationNotice,
  PlaceCarousel,
} from '@/features/discover';
import { useProfile } from '@/features/profile';
import { WeatherCard } from '@/features/weather';
import { useTranslation } from '@/lib/i18n';
import { FALLBACK_POSITION, useUserPosition } from '@/lib/location';
import { colors } from '@/theme/tokens';

const PIN_SIZE = 16;

export default function HomeScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const { top } = useSafeAreaInsets();
  const [filter, setFilter] = useState<DiscoverFilter>('popular');
  const profile = useProfile();
  const location = useUserPosition();
  const position = location.position ?? (location.status === 'loading' ? null : FALLBACK_POSITION);
  const placeName = location.position ? t('home.nearYou') : t('home.kandy');

  const openPlace = useCallback((id: string) => router.push(`/places/${id}`), [router]);

  return (
    <View className="flex-1">
      <Backdrop />
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingTop: top + 20, paddingBottom: 24 }}
      >
        <View className="flex-row items-center justify-between gap-4 px-screen">
          <View className="flex-1">
            {position ? (
              <View className="flex-row items-center gap-1.5">
                <PinIcon color={colors.primary} size={PIN_SIZE} />
                <Text className="font-medium text-caption text-on-surface-variant">
                  {placeName}
                </Text>
              </View>
            ) : null}
            <Text accessibilityRole="header" className="font-title text-title text-on-surface">
              {profile?.name ? t('home.hello', { name: profile.name }) : t('home.helloGuest')}
            </Text>
            <Text className="font-body text-body text-on-surface-variant">{t('home.subline')}</Text>
          </View>
          <Avatar
            name={profile?.name ?? null}
            photoUrl={profile?.photoUrl ?? null}
            label={t('home.openProfile')}
            onPress={() => router.navigate('/profile')}
          />
        </View>
        <View className="px-screen pb-4 pt-5">
          <SearchBar
            placeholder={t('home.search')}
            filterLabel={t('home.filters')}
            onOpen={() => router.push('/search')}
            onFilter={() => router.push('/search?filters=open')}
          />
        </View>
        {position ? (
          <View className="px-screen pb-4">
            <WeatherCard title={placeName} position={position} />
          </View>
        ) : null}
        <View className="px-screen">
          <SectionHeader
            title={t(`discover.titles.${filter}`)}
            action={{ label: t('home.viewAll'), onPress: () => router.push('/search') }}
          />
        </View>
        <FilterChips value={filter} onChange={setFilter} />
        <LocationNotice status={location.status} onAsk={() => void location.ask()} />
        <PlaceCarousel position={position} filter={filter} onOpen={openPlace} />
      </ScrollView>
    </View>
  );
}
