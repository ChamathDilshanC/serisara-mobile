/**
 * @file saved.tsx
 * @description Saved tab. The list of places follows with the offline phase.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-17
 * @module app/(tabs)/saved
 */
import { useRouter } from 'expo-router';
import { View } from 'react-native';

import { EmptyState, HeartIcon } from '@/components/ui';
import { RequireSignIn } from '@/features/auth';
import { useTranslation } from '@/lib/i18n';

export default function SavedScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  return (
    <RequireSignIn icon={HeartIcon} title={t('saved.guest.title')} text={t('saved.guest.text')}>
      <View className="flex-1 justify-center">
        <EmptyState
          icon={HeartIcon}
          title={t('saved.empty.title')}
          text={t('saved.empty.text')}
          action={{ label: t('saved.empty.action'), onPress: () => router.navigate('/') }}
        />
      </View>
    </RequireSignIn>
  );
}
