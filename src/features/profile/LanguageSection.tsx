/**
 * @file LanguageSection.tsx
 * @description Choice of the app's language. Open to guests too.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-23
 * @module features/profile/LanguageSection
 */
import { Text, View } from 'react-native';

import { FilterChip } from '@/components/ui';
import { type Language, LANGUAGES, setLanguage, useLanguage, useTranslation } from '@/lib/i18n';

/** Never translated, so that everybody finds their own language. */
const NAMES: Record<Language, string> = { en: 'English', si: 'සිංහල', ta: 'தமிழ்' };

interface LanguageSectionProps {
  /** Without the visible heading and centred, for the intro. Screen readers still hear it. */
  isCompact?: boolean;
}

export function LanguageSection({ isCompact = false }: LanguageSectionProps) {
  const { t } = useTranslation();
  const current = useLanguage();
  return (
    <View className="gap-3">
      {isCompact ? null : (
        <Text className="font-label text-label text-on-surface">{t('profile.language')}</Text>
      )}
      <View
        accessibilityRole="radiogroup"
        accessibilityLabel={t('profile.language')}
        className={`flex-row flex-wrap gap-3 ${isCompact ? 'justify-center' : ''}`}
      >
        {LANGUAGES.map((language) => (
          <FilterChip
            key={language}
            label={NAMES[language]}
            language={language}
            isSelected={language === current}
            onPress={() => setLanguage(language)}
          />
        ))}
      </View>
    </View>
  );
}
