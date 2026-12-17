/**
 * @file ResendButton.tsx
 * @description Asks for another email, at most once a minute.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-17
 * @module features/auth/ResendButton
 */
import { useEffect, useState } from 'react';

import { PrimaryButton } from '@/components/ui';
import { useTranslation } from '@/lib/i18n';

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
  return (
    <PrimaryButton
      variant="secondary"
      label={isWaiting ? t('auth.resendIn', { seconds: wait.left }) : t('auth.resend')}
      isBusy={isBusy}
      isDisabled={isDisabled || isWaiting}
      onPress={onPress}
    />
  );
}
