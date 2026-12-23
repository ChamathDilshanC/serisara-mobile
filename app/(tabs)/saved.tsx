/**
 * @file saved.tsx
 * @description Saved tab: guide packs for everybody, and the saved places of signed-in users.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-23
 * @module app/(tabs)/saved
 */
import { useRouter } from 'expo-router';
import { Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Backdrop, DownloadIcon, HeartIcon, ListRow } from '@/components/ui';
import { RequireSignIn } from '@/features/auth';
import { SavedPlaceList } from '@/features/favorites';
import { useTranslation } from '@/lib/i18n';

export default function SavedScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const { top } = useSafeAreaInsets();
  return (
    <View className="flex-1" style={{ paddingTop: top + 24 }}>
      <Backdrop />
      <View className="gap-6 px-screen pb-4">
        <Text accessibilityRole="header" className="font-title text-title text-on-surface">
          {t('saved.title')}
        </Text>
        <ListRow
          icon={DownloadIcon}
          title={t('offline.title')}
          details={t('offline.subtitle')}
          onPress={() => router.push('/offline')}
        />
      </View>
      <RequireSignIn icon={HeartIcon} title={t('saved.guest.title')} text={t('saved.guest.text')}>
        <SavedPlaceList />
      </RequireSignIn>
    </View>
  );
}
