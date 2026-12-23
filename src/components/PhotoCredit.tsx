/**
 * @file PhotoCredit.tsx
 * @description The author and licence of a photo, as CC BY and CC BY-SA ask wherever the photo is
 *   shown. With a source page, the line is a link to it; that page names the licence in full.
 * @author ChamathDilshanC
 * @created 2026-12-23
 * @lastModified 2026-12-23
 * @module components/PhotoCredit
 */
import { Pressable, Text } from 'react-native';

import type { Schemas } from '@/lib/api';
import { useTranslation } from '@/lib/i18n';
import { useOpenLink } from '@/lib/useOpenLink';
import { MAX_FONT_SCALE } from '@/theme/tokens';

import { LinkNotice } from './LinkNotice';

type Credit = Pick<Schemas['PlacePhoto'], 'credit' | 'license_name' | 'source_url'>;

interface PhotoCreditProps {
  photo: Credit | null | undefined;
  /** `dark` on a photo, `surface` on the screen. */
  tone?: 'dark' | 'surface';
}

/** Returns the credit as one line, or null for a photo without an author. */
export function useCreditLine(photo: Credit | null | undefined): string | null {
  const { t } = useTranslation();
  if (!photo?.credit) return null;
  return photo.license_name
    ? t('place.photoCreditLicence', { name: photo.credit, licence: photo.license_name })
    : t('place.photoCredit', { name: photo.credit });
}

export function PhotoCredit({ photo, tone = 'dark' }: PhotoCreditProps) {
  const { t } = useTranslation();
  const { open, isFailed } = useOpenLink();
  const line = useCreditLine(photo);
  if (!line) return null;
  const color = tone === 'dark' ? 'text-on-dark' : 'text-on-surface-variant';
  const text = (
    <Text
      numberOfLines={2}
      maxFontSizeMultiplier={MAX_FONT_SCALE}
      className={`font-medium text-small ${color} ${photo?.source_url ? 'underline' : ''}`}
    >
      {line}
    </Text>
  );
  if (!photo?.source_url) return text;
  const source = photo.source_url;
  return (
    <>
      <Pressable
        accessibilityRole="link"
        accessibilityHint={t('place.photoSource')}
        onPress={() => void open(source)}
        hitSlop={14}
        className="justify-center active:opacity-70"
      >
        {text}
      </Pressable>
      {isFailed ? <LinkNotice /> : null}
    </>
  );
}
