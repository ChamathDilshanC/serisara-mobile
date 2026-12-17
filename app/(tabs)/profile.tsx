/**
 * @file profile.tsx
 * @description The user's profile.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-17
 * @module app/(tabs)/profile
 */
import { View } from 'react-native';

import { EmptyState, ProfileIcon } from '@/components/ui';
import { useTranslation } from '@/lib/i18n';

export default function ProfileScreen() {
  const { t } = useTranslation();
  return (
    <View className="flex-1 justify-center">
      <EmptyState
        icon={ProfileIcon}
        title={t('profile.guest.title')}
        text={t('profile.guest.text')}
      />
    </View>
  );
}
