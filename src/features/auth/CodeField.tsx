/**
 * @file CodeField.tsx
 * @description Field for the six digits that arrive by email. Phones offer the code from the
 *   message.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-17
 * @module features/auth/CodeField
 */
import { TextField } from '@/components/ui';
import { useTranslation } from '@/lib/i18n';

interface CodeFieldProps {
  value: string;
  /** Gets digits only, at most CODE_LENGTH. */
  onChange: (digits: string) => void;
  error?: string | null;
}

export const CODE_LENGTH = 6;

export function CodeField({ value, onChange, error }: CodeFieldProps) {
  const { t } = useTranslation();
  return (
    <TextField
      label={t('auth.code')}
      value={value}
      onChangeText={(text) => onChange(text.replace(/\D/g, '').slice(0, CODE_LENGTH))}
      error={error}
      hint={t('auth.codeHint')}
      autoFocus
      autoComplete="one-time-code"
      textContentType="oneTimeCode"
      inputMode="numeric"
    />
  );
}
