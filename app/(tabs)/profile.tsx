/**
 * @file profile.tsx
 * @description Profile tab.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-17
 * @module app/(tabs)/profile
 */
import { ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ProfileIcon } from '@/components/ui';
import { RequireSignIn } from '@/features/auth';
import { LanguageSection, ProfileCard } from '@/features/profile';
import { useTranslation } from '@/lib/i18n';

export default function ProfileScreen() {
  const { t } = useTranslation();
  const { top } = useSafeAreaInsets();
  return (
    <ScrollView contentContainerStyle={{ flexGrow: 1, paddingTop: top + 24, paddingBottom: 24 }}>
      <Text accessibilityRole="header" className="px-screen pb-8 font-title text-title text-ink">
        {t('profile.title')}
      </Text>
      <RequireSignIn
        icon={ProfileIcon}
        title={t('profile.guest.title')}
        text={t('profile.guest.text')}
      >
        <View className="px-screen">
          <ProfileCard />
        </View>
      </RequireSignIn>
      <View className="px-screen pt-10">
        <LanguageSection />
      </View>
    </ScrollView>
  );
}
