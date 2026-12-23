/**
 * @file LegalNotice.tsx
 * @description What people agree to when they sign in, with links to both texts.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-23
 * @module features/about/LegalNotice
 */
import { Pressable, Text, View } from 'react-native';

import { LinkNotice } from '@/components/LinkNotice';
import { useTranslation } from '@/lib/i18n';

import { type LegalDocument, useLegalPage } from './useLegalPage';

const DOCUMENTS: LegalDocument[] = ['terms', 'privacy'];

export function LegalNotice() {
  const { t } = useTranslation();
  const { open, isMissing, isFailed } = useLegalPage();
  return (
    <View>
      <Text className="font-medium text-caption text-on-surface-variant">{t('about.agree')}</Text>
      {/* Links of their own, because words inside a sentence are too small to tap. */}
      <View className="flex-row flex-wrap gap-x-6">
        {DOCUMENTS.map((document) => (
          <Pressable
            key={document}
            accessibilityRole="link"
            onPress={() => open(document)}
            className="min-h-touch justify-center active:opacity-70"
          >
            <Text className="font-medium text-caption text-on-surface underline">
              {t(`about.${document}`)}
            </Text>
          </Pressable>
        ))}
      </View>
      {isMissing ? (
        <Text
          accessibilityRole="alert"
          className="font-medium text-caption text-on-surface-variant"
        >
          {t('about.noServer')}
        </Text>
      ) : null}
      {isFailed ? <LinkNotice /> : null}
    </View>
  );
}
