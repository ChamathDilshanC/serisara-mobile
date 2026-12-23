/**
 * @file AboutSection.tsx
 * @description Terms of use, privacy policy, the logo and the version of the app, which a bug report needs.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-23
 * @module features/about/AboutSection
 */
import Constants from 'expo-constants';
import { Text, View } from 'react-native';

import { LinkNotice } from '@/components/LinkNotice';
import { DocumentIcon, ListRow, Logo, PrivacyIcon, SectionHeader } from '@/components/ui';
import { env } from '@/lib/env';
import { useTranslation } from '@/lib/i18n';

import { useLegalPage } from './useLegalPage';

const LOGO_HEIGHT = 32;

export function AboutSection() {
  const { t } = useTranslation();
  const { open, isMissing, isFailed } = useLegalPage();
  const version = Constants.expoConfig?.version ?? '';
  return (
    <View className="gap-3">
      <SectionHeader title={t('about.title')} />
      <ListRow icon={DocumentIcon} title={t('about.terms')} onPress={() => open('terms')} />
      <ListRow icon={PrivacyIcon} title={t('about.privacy')} onPress={() => open('privacy')} />
      {isMissing ? (
        <Text
          accessibilityRole="alert"
          className="font-medium text-caption text-on-surface-variant"
        >
          {t('about.noServer')}
        </Text>
      ) : null}
      {isFailed ? <LinkNotice /> : null}
      <View className="pt-4">
        <Logo height={LOGO_HEIGHT} />
      </View>
      <Text className="font-medium text-caption text-on-surface-variant">
        {t(env.apiMode === 'mock' ? 'about.demoVersion' : 'about.version', { version })}
      </Text>
    </View>
  );
}
