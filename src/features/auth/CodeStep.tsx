/**
 * @file CodeStep.tsx
 * @description Second step of the sign-in: the code from the email.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-17
 * @module features/auth/CodeStep
 */
import { useEffect, useState } from 'react';
import { Text, View } from 'react-native';

import { PrimaryButton, TextField } from '@/components/ui';
import { auth } from '@/lib/auth';
import { useTranslation } from '@/lib/i18n';

import { useAuthAction } from './useAuthAction';

interface CodeStepProps {
  email: string;
}

const CODE_LENGTH = 6;
/** Supabase refuses a second email within a minute. */
const RESEND_AFTER_S = 60;

function useCountdown(seconds: number) {
  const [left, setLeft] = useState(seconds);
  const isRunning = left > 0;
  useEffect(() => {
    if (!isRunning) return;
    const timer = setInterval(() => setLeft((value) => value - 1), 1000);
    return () => clearInterval(timer);
  }, [isRunning]);
  return { left, restart: () => setLeft(seconds) };
}

export function CodeStep({ email }: CodeStepProps) {
  const { t } = useTranslation();
  const [code, setCode] = useState('');
  const verify = useAuthAction();
  const resend = useAuthAction();
  const wait = useCountdown(RESEND_AFTER_S);
  const problem = verify.problem ?? resend.problem;

  const submit = (value: string) => verify.run(() => auth.verifyCode(email, value));
  const change = (text: string) => {
    const digits = text.replace(/\D/g, '').slice(0, CODE_LENGTH);
    setCode(digits);
    verify.reset();
    // The last digit, or the suggestion above the keyboard, is enough.
    if (digits.length === CODE_LENGTH && digits !== code) submit(digits);
  };

  return (
    <View className="gap-5">
      <TextField
        label={t('auth.code')}
        value={code}
        onChangeText={change}
        error={problem ? t(`auth.errors.${problem}`) : null}
        hint={t('auth.codeHint')}
        autoFocus
        autoComplete="one-time-code"
        textContentType="oneTimeCode"
        inputMode="numeric"
      />
      <PrimaryButton
        label={t('auth.signIn')}
        onPress={() => submit(code)}
        isBusy={verify.isBusy}
        isDisabled={code.length < CODE_LENGTH}
      />
      <PrimaryButton
        variant="secondary"
        label={wait.left > 0 ? t('auth.resendIn', { seconds: wait.left }) : t('auth.resend')}
        isBusy={resend.isBusy}
        isDisabled={wait.left > 0}
        onPress={() => {
          verify.reset();
          resend.run(async () => {
            await auth.sendCode(email);
            wait.restart();
          });
        }}
      />
      <Text className="text-center font-body text-body text-muted">{t('auth.spam')}</Text>
    </View>
  );
}
