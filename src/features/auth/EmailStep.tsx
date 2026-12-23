/**
 * @file EmailStep.tsx
 * @description First step of the sign-in: the email address, or Google.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-23
 * @module features/auth/EmailStep
 */
import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { Text, View } from 'react-native';

import { Panel, PrimaryButton, TextField } from '@/components/ui';
import { auth } from '@/lib/auth';
import { useTranslation } from '@/lib/i18n';

import { GoogleButton } from './GoogleButton';
import { type AuthAction, useAuthAction } from './useAuthAction';

interface EmailStepProps {
  email: string;
  onChange: (email: string) => void;
  onSent: () => void;
}

/** Catches typing mistakes only. Whether the address exists shows when the code arrives. */
const isEmail = (text: string) => /^\S+@\S+\.\S+$/.test(text);

export function EmailStep({ email, onChange, onSent }: EmailStepProps) {
  const { t } = useTranslation();
  const [isChecked, setIsChecked] = useState(false);
  const send = useAuthAction();
  const google = useAuthAction();
  const { data: hasGoogle } = useQuery({ queryKey: ['auth', 'google'], queryFn: auth.hasGoogle });
  const address = email.trim();
  const messageOf = ({ problem }: AuthAction) => (problem ? t(`auth.errors.${problem}`) : null);

  const submit = () => {
    setIsChecked(true);
    if (!isEmail(address)) return;
    send.run(async () => {
      await auth.sendCode(address);
      onSent();
    });
  };
  const error = isChecked && !isEmail(address) ? t('auth.errors.invalidEmail') : messageOf(send);

  return (
    <Panel tone="surface" className="rounded-sheet" contentClassName="gap-5 p-5">
      <TextField
        label={t('auth.email')}
        value={email}
        onChangeText={(text) => {
          onChange(text);
          setIsChecked(false);
          send.reset();
        }}
        onSubmitEditing={submit}
        error={error}
        hint={t('auth.emailHint')}
        autoCapitalize="none"
        autoComplete="email"
        inputMode="email"
        textContentType="emailAddress"
        maxLength={254}
      />
      <PrimaryButton label={t('auth.sendCode')} onPress={submit} isBusy={send.isBusy} />
      {hasGoogle ? (
        <View className="gap-5">
          <View className="flex-row items-center gap-4">
            <View className="h-px flex-1 bg-outline-variant" />
            <Text className="font-medium text-caption text-on-surface-variant">{t('auth.or')}</Text>
            <View className="h-px flex-1 bg-outline-variant" />
          </View>
          <GoogleButton
            isBusy={google.isBusy}
            onPress={() => google.run(async () => void (await auth.signInWithGoogle()))}
          />
          {messageOf(google) ? (
            <Text accessibilityRole="alert" className="font-medium text-caption text-error">
              {messageOf(google)}
            </Text>
          ) : null}
        </View>
      ) : null}
    </Panel>
  );
}
