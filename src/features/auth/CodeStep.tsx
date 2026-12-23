/**
 * @file CodeStep.tsx
 * @description Second step of signing in: the code from the email.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-23
 * @module features/auth/CodeStep
 */
import { useState } from 'react';
import { Text, View } from 'react-native';

import { Panel, PrimaryButton } from '@/components/ui';
import { auth } from '@/lib/auth';
import { useTranslation } from '@/lib/i18n';

import { CODE_LENGTH, CodeField } from './CodeField';
import { ResendButton } from './ResendButton';
import { useAuthAction } from './useAuthAction';

interface CodeStepProps {
  email: string;
}

export function CodeStep({ email }: CodeStepProps) {
  const { t } = useTranslation();
  const [code, setCode] = useState('');
  const [sent, setSent] = useState(1);
  const verify = useAuthAction();
  const resend = useAuthAction();
  const problem = verify.problem ?? resend.problem;

  const submit = (value: string) => verify.run(() => auth.verifyCode(email, value));
  const change = (digits: string) => {
    setCode(digits);
    verify.reset();
    // The last digit, or the suggestion above the keyboard, is enough.
    if (digits.length === CODE_LENGTH && digits !== code) submit(digits);
  };

  return (
    <View className="gap-4">
      <Panel tone="surface" className="rounded-sheet" contentClassName="gap-5 p-5">
        <CodeField
          value={code}
          onChange={change}
          error={problem ? t(`auth.errors.${problem}`) : null}
          isAccepted={verify.isDone}
        />
        <PrimaryButton
          label={t('auth.signIn')}
          onPress={() => submit(code)}
          isBusy={verify.isBusy}
          isDisabled={code.length < CODE_LENGTH}
        />
      </Panel>
      <ResendButton
        sent={sent}
        isBusy={resend.isBusy}
        onPress={() => {
          verify.reset();
          resend.run(async () => {
            await auth.sendCode(email);
            setSent((count) => count + 1);
          });
        }}
      />
      <Text className="text-center font-body text-caption text-on-surface-variant">
        {t('auth.spam')}
      </Text>
    </View>
  );
}
