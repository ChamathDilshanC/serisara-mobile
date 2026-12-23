/**
 * @file ResendButton.tsx
 * @description Asks for another email, at most once a minute.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-23
 * @module features/auth/ResendButton
 */
import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, Text } from 'react-native';

import { useTranslation } from '@/lib/i18n';
import { colors, MAX_FONT_SCALE } from '@/theme/tokens';

interface ResendButtonProps {
  /** Number of emails sent so far. Every change starts the wait again. */
  sent: number;
  onPress: () => void;
  isBusy: boolean;
  isDisabled?: boolean;
}

/** Supabase refuses a second email within a minute. */
const RESEND_AFTER_S = 60;

export function ResendButton({ sent, onPress, isBusy, isDisabled = false }: ResendButtonProps) {
  const { t } = useTranslation();
  const [wait, setWait] = useState({ sent, left: RESEND_AFTER_S });
  if (wait.sent !== sent) setWait({ sent, left: RESEND_AFTER_S });
  const isWaiting = wait.left > 0;
  useEffect(() => {
    if (!isWaiting) return;
    const timer = setInterval(
      () => setWait((before) => ({ ...before, left: before.left - 1 })),
      1000,
    );
    return () => clearInterval(timer);
  }, [isWaiting, sent]);
  const label = isWaiting ? t('auth.resendIn', { seconds: wait.left }) : t('auth.resend');
  const isBlocked = isDisabled || isWaiting || isBusy;
  // A quiet text button: while it waits it is grey, then it turns into a link in blue.
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      aria-disabled={isBlocked}
      aria-busy={isBusy}
      disabled={isBlocked}
      onPress={onPress}
      className="min-h-touch flex-row items-center justify-center gap-2 self-center px-4 active:opacity-70"
    >
      <Text
        maxFontSizeMultiplier={MAX_FONT_SCALE}
        style={{ fontVariant: ['tabular-nums'] }}
        className={`font-label text-caption ${isWaiting || isDisabled ? 'text-on-surface-variant' : 'text-primary'}`}
      >
        {label}
      </Text>
      {isBusy ? <ActivityIndicator color={colors.primary} /> : null}
    </Pressable>
  );
}
