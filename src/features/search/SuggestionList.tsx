/**
 * @file SuggestionList.tsx
 * @description Places of the map provider with the required credits.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-23
 * @module features/search/SuggestionList
 */
import { useRouter } from 'expo-router';
import { Pressable, Text, View } from 'react-native';

import { ApiErrorState } from '@/components/ApiErrorState';
import { MapCredit } from '@/components/MapCredit';
import { ListRow, PinIcon, ProfileIcon, SectionHeader } from '@/components/ui';
import { useTranslation } from '@/lib/i18n';
import { colors } from '@/theme/tokens';

import type { Suggestion } from './useSuggestions';

interface SuggestionListProps {
  suggestions: Suggestion[];
  /** True for guests. They get an invitation to sign in instead. */
  isForbidden: boolean;
  error: Error | null;
  onRetry: () => void;
  onSelect: (suggestion: Suggestion) => void;
}

const ICON_SIZE = 20;

export function SuggestionList({
  suggestions,
  isForbidden,
  error,
  onRetry,
  onSelect,
}: SuggestionListProps) {
  const { t } = useTranslation();
  const router = useRouter();
  if (isForbidden) {
    return (
      <View className="pt-4">
        <ListRow
          icon={ProfileIcon}
          title={t('search.guest.title')}
          details={t('search.guest.text')}
          onPress={() => router.push('/sign-in')}
        />
      </View>
    );
  }
  if (error) return <ApiErrorState error={error} onRetry={onRetry} />;
  if (suggestions.length === 0) return null;
  return (
    <View className="pt-4">
      <SectionHeader title={t('search.more')} />
      {suggestions.map((suggestion) => (
        <Pressable
          key={suggestion.provider_place_id}
          accessibilityRole="button"
          accessibilityLabel={`${suggestion.main_text}, ${suggestion.secondary_text}`}
          onPress={() => onSelect(suggestion)}
          className="min-h-touch flex-row items-center gap-4 py-2 active:opacity-70"
        >
          <PinIcon color={colors['on-surface-variant']} size={ICON_SIZE} />
          <View className="flex-1">
            <Text numberOfLines={1} className="font-label text-label text-on-surface">
              {suggestion.main_text}
            </Text>
            <Text numberOfLines={1} className="font-medium text-caption text-on-surface-variant">
              {suggestion.secondary_text}
            </Text>
          </View>
        </Pressable>
      ))}
      <MapCredit />
    </View>
  );
}
