/**
 * @file LinkNotice.tsx
 * @description Says that a link to another app or to a page could not be opened.
 * @author ChamathDilshanC
 * @created 2026-12-21
 * @lastModified 2026-12-21
 * @module components/LinkNotice
 */
import { Text } from 'react-native';

import { useTranslation } from '@/lib/i18n';
import { useAnnouncement } from '@/lib/useAnnouncement';

export function LinkNotice() {
  const { t } = useTranslation();
  const text = t('errors.link');
  useAnnouncement(text);
  return (
    <Text
      accessibilityRole="alert"
      accessibilityLiveRegion="polite"
      className="font-medium text-caption text-ink"
    >
      {text}
    </Text>
  );
}
