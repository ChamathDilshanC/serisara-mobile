/**
 * @file delete-account.tsx
 * @description Screen that deletes the account. It opens from the settings on the Profile tab.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-22
 * @module app/delete-account
 */
import { KeyboardAvoidingView, Platform, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Backdrop, BackIcon, IconCircleButton } from '@/components/ui';
import { DeleteAccount } from '@/features/account';
import { useTranslation } from '@/lib/i18n';
import { useGoBack } from '@/lib/useGoBack';

export default function DeleteAccountScreen() {
  const { t } = useTranslation();
  const goBack = useGoBack();
  const { top, bottom } = useSafeAreaInsets();
  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      className="flex-1"
    >
      <Backdrop />
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ flexGrow: 1, paddingTop: top + 16, paddingBottom: bottom + 24 }}
      >
        <View className="grow gap-8 px-screen">
          <IconCircleButton
            tone="plain"
            icon={BackIcon}
            label={t('common.back')}
            onPress={goBack}
          />
          <DeleteAccount />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
