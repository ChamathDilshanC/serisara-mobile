/**
 * @file OfflineFrame.tsx
 * @description Shows a line above every screen while there is no connection.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-23
 * @module components/OfflineFrame
 */
import { StatusBar } from 'expo-status-bar';
import type { ReactNode } from 'react';
import { Text, View } from 'react-native';
import { SafeAreaInsetsContext, useSafeAreaInsets } from 'react-native-safe-area-context';

import { useTranslation } from '@/lib/i18n';
import { useIsOnline } from '@/lib/network';
import { useAnnouncement } from '@/lib/useAnnouncement';
import { colors, MAX_FONT_SCALE } from '@/theme/tokens';

import { OfflineIcon } from './ui';

const ICON_SIZE = 18;

export function OfflineFrame({ children }: { children: ReactNode }) {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const isOnline = useIsOnline();
  useAnnouncement(isOnline ? null : t('offline.banner'));
  return (
    <View className="flex-1 bg-on-surface">
      <StatusBar style={isOnline ? 'dark' : 'light'} />
      {isOnline ? null : (
        <View
          accessible
          accessibilityRole="alert"
          accessibilityLiveRegion="polite"
          className="flex-row items-center gap-3 px-screen pb-3"
          style={{ paddingTop: insets.top + 12 }}
        >
          <OfflineIcon color={colors['on-dark']} size={ICON_SIZE} />
          <Text
            maxFontSizeMultiplier={MAX_FONT_SCALE}
            className="flex-1 font-medium text-caption text-on-dark"
          >
            {t('offline.banner')}
          </Text>
        </View>
      )}
      {/* The line already keeps its distance from the top edge, so the screens must not. */}
      <SafeAreaInsetsContext.Provider value={isOnline ? insets : { ...insets, top: 0 }}>
        <View className="flex-1">{children}</View>
      </SafeAreaInsetsContext.Provider>
    </View>
  );
}
