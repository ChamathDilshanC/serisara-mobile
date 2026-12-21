/**
 * @file sign-in.tsx
 * @description Sign-in with a code by email or with Google. New addresses get an account
 *   automatically.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-21
 * @module app/sign-in
 */
import { useEffect, useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BackIcon, IconCircleButton, Logo } from '@/components/ui';
import { LegalNotice } from '@/features/about';
import { CodeStep, EmailStep } from '@/features/auth';
import { MOCK_CODE } from '@/lib/auth';
import { env } from '@/lib/env';
import { useTranslation } from '@/lib/i18n';
import { useGoBack } from '@/lib/useGoBack';
import { useSession } from '@/stores/session';

const LOGO_HEIGHT = 40;

export default function SignInScreen() {
  const { t } = useTranslation();
  const goBack = useGoBack();
  const { top, bottom } = useSafeAreaInsets();
  const [email, setEmail] = useState('');
  const [isSent, setIsSent] = useState(false);
  const isMember = useSession((state) => state.status === 'member');

  // Both ways of signing in end here, whichever screen of the system came in between.
  useEffect(() => {
    if (isMember) goBack();
  }, [isMember, goBack]);

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      className="flex-1"
    >
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingTop: top + 16, paddingBottom: bottom + 24 }}
      >
        <View className="gap-8 px-screen">
          <IconCircleButton
            tone="plain"
            icon={BackIcon}
            label={isSent ? t('auth.changeEmail') : t('common.back')}
            onPress={isSent ? () => setIsSent(false) : goBack}
          />
          <Logo height={LOGO_HEIGHT} />
          <View className="gap-2">
            <Text accessibilityRole="header" className="font-title text-title text-ink">
              {t(isSent ? 'auth.codeTitle' : 'auth.title')}
            </Text>
            <Text className="font-body text-body text-muted">
              {isSent ? t('auth.codeText', { email: email.trim() }) : t('auth.text')}
            </Text>
            {env.apiMode === 'mock' ? (
              <Text className="font-medium text-caption text-muted">
                {t('auth.demo', { code: MOCK_CODE })}
              </Text>
            ) : null}
          </View>
          {isSent ? (
            <CodeStep email={email.trim()} />
          ) : (
            <>
              <EmailStep email={email} onChange={setEmail} onSent={() => setIsSent(true)} />
              <LegalNotice />
            </>
          )}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
