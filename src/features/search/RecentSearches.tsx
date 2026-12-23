/**
 * @file RecentSearches.tsx
 * @description The recent searches, shown while the search field is empty.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-23
 * @module features/search/RecentSearches
 */
import { Pressable, Text, View } from 'react-native';

import { ClockIcon, PinIcon, SectionHeader } from '@/components/ui';
import { useTranslation } from '@/lib/i18n';
import { colors } from '@/theme/tokens';

import { type Recent, useRecents } from './recents';

const ICON_SIZE = 20;

export function RecentSearches({ onSelect }: { onSelect: (recent: Recent) => void }) {
  const { t } = useTranslation();
  const { items, clear } = useRecents();
  if (items.length === 0) return null;
  return (
    <View className="pb-4">
      <SectionHeader
        title={t('search.recent')}
        action={{ label: t('search.clearRecent'), onPress: clear }}
      />
      {items.map((item) => {
        const IconComponent = item.type === 'place' ? PinIcon : ClockIcon;
        const text = item.type === 'place' ? item.name : item.text;
        return (
          <Pressable
            key={`${item.type}:${text}`}
            accessibilityRole="button"
            accessibilityLabel={text}
            onPress={() => onSelect(item)}
            className="min-h-touch flex-row items-center gap-4 active:opacity-70"
          >
            <IconComponent color={colors['on-surface-variant']} size={ICON_SIZE} />
            <Text numberOfLines={1} className="flex-1 font-body text-body text-on-surface">
              {text}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}
