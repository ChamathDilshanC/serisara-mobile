/**
 * @file LocationNotice.tsx
 * @description Says which area is shown without the user's position, and offers to use it.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-17
 * @module features/discover/LocationNotice
 */
import { Platform, Pressable, Text, View } from 'react-native';

import { useTranslation } from '@/lib/i18n';
import type { LocationStatus } from '@/lib/location';

interface LocationNoticeProps {
  status: LocationStatus;
  onAsk: () => void;
}

export function LocationNotice({ status, onAsk }: LocationNoticeProps) {
  const { t } = useTranslation();
  if (status === 'loading' || status === 'ready') return null;
  const isBlocked = status === 'blocked';
  // Browsers do not let a page open their settings.
  const canAsk = status !== 'outside' && !(isBlocked && Platform.OS === 'web');
  return (
    <View className="px-screen pb-2">
      <Text className="font-body text-caption text-muted">
        {t(status === 'outside' ? 'location.outside' : 'location.aroundKandy')}
      </Text>
      {canAsk ? (
        <Pressable
          accessibilityRole="button"
          onPress={onAsk}
          className="min-h-touch justify-center active:opacity-70"
        >
          <Text className="font-label text-label text-ink">
            {t(isBlocked ? 'location.settings' : 'location.use')}
          </Text>
        </Pressable>
      ) : null}
    </View>
  );
}
