/**
 * @file profile.tsx
 * @description Profile tab.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-23
 * @module app/(tabs)/profile
 */
import { useRouter } from 'expo-router';
import { ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  Backdrop,
  IntroIcon,
  ListRow,
  ProfileIcon,
  SectionHeader,
  TrashIcon,
} from '@/components/ui';
import { AboutSection } from '@/features/about';
import { RequireSignIn } from '@/features/auth';
import { LanguageSection, ProfileCard } from '@/features/profile';
import { useTranslation } from '@/lib/i18n';
import { useSession } from '@/stores/session';

export default function ProfileScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const isMember = useSession((state) => state.status === 'member');
  const { top } = useSafeAreaInsets();
  return (
    <View className="flex-1">
      <Backdrop />
      <ScrollView contentContainerStyle={{ flexGrow: 1, paddingTop: top + 24, paddingBottom: 24 }}>
        <Text
          accessibilityRole="header"
          className="px-screen pb-8 font-title text-title text-on-surface"
        >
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
        <View className="gap-5 px-screen pt-10">
          <SectionHeader title={t('profile.settings')} />
          <LanguageSection />
          <ListRow
            icon={IntroIcon}
            title={t('profile.intro')}
            details={t('profile.introHint')}
            onPress={() => router.push('/intro')}
          />
          {isMember ? (
            <ListRow
              icon={TrashIcon}
              title={t('deleteAccount.title')}
              details={t('deleteAccount.hint')}
              onPress={() => router.push('/delete-account')}
            />
          ) : null}
        </View>
        <View className="px-screen pt-10">
          <AboutSection />
        </View>
      </ScrollView>
    </View>
  );
}
