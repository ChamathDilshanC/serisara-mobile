/**
 * @file NameSheet.tsx
 * @description Panel for changing the display name.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-17
 * @module features/profile/NameSheet
 */
import { useState } from 'react';
import { View } from 'react-native';

import { BottomSheet, PrimaryButton, TextField } from '@/components/ui';
import { useTranslation } from '@/lib/i18n';

import { useSaveName } from './hooks';
import { NAME_LENGTH } from './repository';

interface NameSheetProps {
  name: string | null;
  onClose: () => void;
}

export function NameSheet({ name, onClose }: NameSheetProps) {
  const { t } = useTranslation();
  const [text, setText] = useState(name ?? '');
  const { mutate, isPending, isError } = useSaveName(onClose);
  return (
    <BottomSheet isOpen title={t('profile.name')} closeLabel={t('common.close')} onClose={onClose}>
      <View className="gap-5 pb-2">
        <TextField
          label={t('profile.name')}
          value={text}
          onChangeText={setText}
          onSubmitEditing={() => mutate(text)}
          hint={t('profile.nameHint')}
          error={isError ? t('profile.saveFailed') : null}
          autoComplete="name"
          textContentType="name"
          maxLength={NAME_LENGTH}
        />
        <PrimaryButton label={t('common.save')} onPress={() => mutate(text)} isBusy={isPending} />
      </View>
    </BottomSheet>
  );
}
