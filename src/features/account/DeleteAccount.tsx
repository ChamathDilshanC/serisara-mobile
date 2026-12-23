/**
 * @file DeleteAccount.tsx
 * @description Deletes the account in three steps: what it means, the code from the email, and
 *   the result.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-23
 * @module features/account/DeleteAccount
 */
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Text, View } from 'react-native';

import { ConfirmSheet, PrimaryButton, ProfileIcon } from '@/components/ui';
import { CODE_LENGTH, CodeField, RequireSignIn, ResendButton } from '@/features/auth';
import { MOCK_CODE } from '@/lib/auth';
import { env } from '@/lib/env';
import { useTranslation } from '@/lib/i18n';
import { useIsOnline } from '@/lib/network';
import { useSession } from '@/stores/session';

import { useDeleteAccount } from './useDeleteAccount';

/** What disappears. The order matches the importance for the user. */
const DELETED = ['account', 'trips', 'reviews', 'device'] as const;

function Explanation() {
  const { t } = useTranslation();
  return (
    <View className="gap-4">
      <Text className="font-body text-body text-on-surface">{t('deleteAccount.text')}</Text>
      <View className="gap-2 rounded-card border border-outline-variant bg-surface-container-low p-5">
        {DELETED.map((item) => (
          <View key={item} className="flex-row gap-3">
            <Text aria-hidden className="font-body text-body text-on-surface-variant">
              •
            </Text>
            <Text className="flex-1 font-body text-body text-on-surface">
              {t(`deleteAccount.items.${item}`)}
            </Text>
          </View>
        ))}
      </View>
      <Text className="font-body text-body text-on-surface-variant">
        {t('deleteAccount.final')}
      </Text>
    </View>
  );
}

export function DeleteAccount() {
  const { t } = useTranslation();
  const router = useRouter();
  const isOnline = useIsOnline();
  const email = useSession((state) => state.user?.email ?? '');
  const [code, setCode] = useState('');
  const [isAsking, setIsAsking] = useState(false);
  const deletion = useDeleteAccount();
  const { step, sent, problem } = deletion;
  const message = problem
    ? t(`deleteAccount.errors.${problem.kind}`, { minutes: problem.minutes })
    : null;

  const offlineNote = isOnline ? null : (
    <Text accessibilityRole="alert" className="font-medium text-caption text-error">
      {t('deleteAccount.offline')}
    </Text>
  );

  if (step === 'done') {
    return (
      <View className="gap-8">
        <View className="gap-2">
          <Text
            accessibilityRole="header"
            accessibilityLiveRegion="polite"
            className="font-title text-title text-on-surface"
          >
            {t('deleteAccount.doneTitle')}
          </Text>
          <Text className="font-body text-body text-on-surface-variant">
            {t('deleteAccount.doneText')}
          </Text>
        </View>
        <PrimaryButton label={t('deleteAccount.toStart')} onPress={() => router.dismissTo('/')} />
      </View>
    );
  }

  return (
    <View className="grow gap-6">
      <Text accessibilityRole="header" className="font-title text-title text-on-surface">
        {t('deleteAccount.title')}
      </Text>
      {step === 'explain' ? (
        <RequireSignIn
          icon={ProfileIcon}
          title={t('profile.guest.title')}
          text={t('deleteAccount.guest')}
        >
          <View className="gap-6">
            <Explanation />
            <View className="gap-3">
              <Text className="font-body text-body text-on-surface-variant">
                {t('deleteAccount.codeNote', { email })}
              </Text>
              {message ? (
                <Text accessibilityRole="alert" className="font-medium text-caption text-error">
                  {message}
                </Text>
              ) : null}
              {offlineNote}
              <PrimaryButton
                label={t('auth.sendCode')}
                onPress={() => deletion.sendCode(email)}
                isBusy={deletion.isSending}
                isDisabled={!isOnline}
              />
            </View>
          </View>
        </RequireSignIn>
      ) : (
        <View className="gap-5">
          <Text className="font-body text-body text-on-surface-variant">
            {t('auth.codeText', { email: sent.to })}
          </Text>
          {env.apiMode === 'mock' ? (
            <Text className="font-medium text-caption text-on-surface-variant">
              {t('deleteAccount.demo', { code: MOCK_CODE })}
            </Text>
          ) : null}
          <CodeField
            value={code}
            onChange={(digits) => {
              setCode(digits);
              deletion.forgetProblem();
            }}
            error={message}
          />
          {offlineNote}
          <PrimaryButton
            variant="danger"
            label={t('deleteAccount.confirm')}
            onPress={() => setIsAsking(true)}
            isBusy={deletion.isDeleting}
            isDisabled={!isOnline || code.length < CODE_LENGTH}
          />
          <ResendButton
            sent={sent.count}
            isBusy={deletion.isSending}
            isDisabled={!isOnline || deletion.isDeleting}
            onPress={() => deletion.sendCode(sent.to)}
          />
          <Text className="text-center font-body text-body text-on-surface-variant">
            {t('auth.spam')}
          </Text>
        </View>
      )}
      {isAsking ? (
        <ConfirmSheet
          isDestructive
          title={t('deleteAccount.askTitle')}
          text={t('deleteAccount.askText')}
          confirmLabel={t('deleteAccount.confirm')}
          cancelLabel={t('common.cancel')}
          onConfirm={() => deletion.deleteAccount(code)}
          onClose={() => setIsAsking(false)}
        />
      ) : null}
    </View>
  );
}
