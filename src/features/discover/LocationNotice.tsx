/**
 * @file LocationNotice.tsx
 * @description Says which area is shown without the user's position, and offers to use it.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-23
 * @module features/discover/LocationNotice
 */
import { Platform, Text, View } from 'react-native';

import { LocateIcon, Ripple } from '@/components/ui';
import { useTranslation } from '@/lib/i18n';
import type { LocationStatus } from '@/lib/location';
import { colors, ripples } from '@/theme/tokens';

const ICON_SIZE = 18;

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
      <Text className="font-body text-caption text-on-surface-variant">
        {t(status === 'outside' ? 'location.outside' : 'location.aroundKandy')}
      </Text>
      {canAsk ? (
        // A text button of Material 3, aligned with the text above it.
        <Ripple
          accessibilityRole="button"
          onPress={onAsk}
          rippleColor={ripples.primary}
          borderless
          className="-ml-3 mt-1 min-h-touch flex-row items-center gap-2 self-start overflow-hidden rounded-pill px-3"
        >
          <>
            <LocateIcon color={colors.primary} size={ICON_SIZE} />
            <Text className="font-label text-caption text-primary">
              {t(isBlocked ? 'location.settings' : 'location.use')}
            </Text>
          </>
        </Ripple>
      ) : null}
    </View>
  );
}
