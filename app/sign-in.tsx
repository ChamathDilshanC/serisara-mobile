/**
 * @file sign-in.tsx
 * @description Sign-in with a code by email or with Google, on the bluer sky of the welcome with
 *   the road of the logo behind it. New addresses get an account automatically.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-23
 * @module app/sign-in
 */
import { useEffect, useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  Backdrop,
  BackIcon,
  Panel,
  IconCircleButton,
  Logo,
  LogoWatermark,
  MailIcon,
} from '@/components/ui';
import { LegalNotice } from '@/features/about';
import { CodeStep, EmailStep } from '@/features/auth';
import { MOCK_CODE } from '@/lib/auth';
import { env } from '@/lib/env';
import { useTranslation } from '@/lib/i18n';
import { useGoBack } from '@/lib/useGoBack';
import { useSession } from '@/stores/session';
import { colors, MAX_FONT_SCALE } from '@/theme/tokens';

const LOGO_HEIGHT = 40;
const MAIL_ICON_SIZE = 30;
/** The road of the logo, cut by the top right corner. */
const WATERMARK = { size: 420, right: -150, top: -70 };

export default function SignInScreen() {
  const { t } = useTranslation();
  const goBack = useGoBack();
  const { top, bottom } = useSafeAreaInsets();
  const [email, setEmail] = useState('');
  const [isSent, setIsSent] = useState(false);
  const isMember = useSession((state) => state.status === 'member');
  const address = email.trim();

  // Both ways of signing in end here, whichever screen of the system came in between.
  useEffect(() => {
    if (isMember) goBack();
  }, [isMember, goBack]);

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      className="flex-1 overflow-hidden"
    >
      <Backdrop variant="welcome" />
      <View style={{ position: 'absolute', right: WATERMARK.right, top: WATERMARK.top }}>
        <LogoWatermark size={WATERMARK.size} />
      </View>
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ flexGrow: 1, paddingTop: top + 16, paddingBottom: bottom + 24 }}
      >
        <View className="flex-1 gap-7 px-screen">
          <IconCircleButton
            tone="plain"
            icon={BackIcon}
            label={isSent ? t('auth.changeEmail') : t('common.back')}
            onPress={isSent ? () => setIsSent(false) : goBack}
          />
          {isSent ? (
            <View aria-hidden className="self-start">
              <Panel
                tone="surface"
                className="rounded-card"
                contentClassName="h-16 w-16 items-center justify-center"
              >
                <MailIcon color={colors.primary} size={MAIL_ICON_SIZE} />
              </Panel>
            </View>
          ) : (
            <Logo height={LOGO_HEIGHT} />
          )}
          <View className="gap-2">
            <Text
              accessibilityRole="header"
              maxFontSizeMultiplier={MAX_FONT_SCALE}
              className="font-title text-title text-on-surface"
            >
              {t(isSent ? 'auth.checkEmail' : 'auth.welcome')}
            </Text>
            <Text
              maxFontSizeMultiplier={MAX_FONT_SCALE}
              className="font-body text-body text-on-surface-variant"
            >
              {isSent ? t('auth.codeSent', { email: address }) : t('auth.welcomeText')}
            </Text>
            {env.apiMode === 'mock' ? (
              <Text className="font-medium text-caption text-on-surface-variant">
                {t('auth.demo', { code: MOCK_CODE })}
              </Text>
            ) : null}
          </View>
          {isSent ? (
            <CodeStep email={address} />
          ) : (
            <>
              <EmailStep email={email} onChange={setEmail} onSent={() => setIsSent(true)} />
              <View className="mt-auto">
                <LegalNotice />
              </View>
            </>
          )}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
