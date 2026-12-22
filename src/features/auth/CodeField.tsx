/**
 * @file CodeField.tsx
 * @description Field for the six digits that arrive by email. Phones offer the code from the
 *   message.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-22
 * @module features/auth/CodeField
 */
import { OtpInput } from '@/components/ui';
import { useTranslation } from '@/lib/i18n';

interface CodeFieldProps {
  value: string;
  /** Gets digits only, at most CODE_LENGTH. */
  onChange: (digits: string) => void;
  error?: string | null;
  /** The code was accepted. */
  isAccepted?: boolean;
}

/** Supabase sends codes of six digits. */
export const CODE_LENGTH = 6;

/** The code of an email, one box per digit, with the texts of sign-in. */
export function CodeField({ value, onChange, error, isAccepted = false }: CodeFieldProps) {
  const { t } = useTranslation();
  return (
    <OtpInput
      label={t('auth.code')}
      length={CODE_LENGTH}
      value={value}
      onChange={onChange}
      hint={t('auth.codeHint')}
      error={error}
      success={isAccepted ? t('auth.codeAccepted') : null}
      autoFocus
    />
  );
}
