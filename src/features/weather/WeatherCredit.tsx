/**
 * @file WeatherCredit.tsx
 * @description The credit that MET Norway requires where its forecast is shown.
 * @author ChamathDilshanC
 * @created 2026-12-21
 * @lastModified 2026-12-21
 * @module features/weather/WeatherCredit
 */
import { Pressable, Text, View } from 'react-native';

import { LinkNotice } from '@/components/LinkNotice';
import { useTranslation } from '@/lib/i18n';
import { useOpenLink } from '@/lib/useOpenLink';

/** The names are part of the licence, so they are not translated. */
const CREDITS = [
  { text: 'MET Norway', url: 'https://www.met.no/en' },
  { text: 'CC BY 4.0', url: 'https://creativecommons.org/licenses/by/4.0/' },
];

export function WeatherCredit() {
  const { t } = useTranslation();
  const { open, isFailed } = useOpenLink();
  return (
    <View className="flex-row flex-wrap items-center gap-x-4 pt-1">
      <Text className="font-medium text-caption text-muted">{t('weather.credit')}</Text>
      {CREDITS.map(({ text, url }) => (
        <Pressable
          key={url}
          accessibilityRole="link"
          onPress={() => void open(url)}
          className="min-h-touch min-w-touch justify-center active:opacity-70"
        >
          <Text className="font-medium text-caption text-muted underline">{text}</Text>
        </Pressable>
      ))}
      {isFailed ? <LinkNotice /> : null}
    </View>
  );
}
