/**
 * @file ProfileCard.tsx
 * @description Name, photo and email of the signed-in user, with the buttons to change the name
 *   and to sign out.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-17
 * @module features/profile/ProfileCard
 */
import { useState } from 'react';
import { Text, View } from 'react-native';

import { Avatar, PrimaryButton } from '@/components/ui';
import { auth } from '@/lib/auth';
import { useTranslation } from '@/lib/i18n';
import { useSession } from '@/stores/session';

import { useProfile } from './hooks';
import { NameSheet } from './NameSheet';

export function ProfileCard() {
  const { t } = useTranslation();
  const email = useSession((state) => state.user?.email);
  const profile = useProfile();
  const [isEditing, setIsEditing] = useState(false);
  const name = profile?.name ?? null;
  const edit = () => setIsEditing(true);
  return (
    <View className="gap-8">
      <View className="flex-row items-center gap-4">
        <Avatar
          name={name}
          photoUrl={profile?.photoUrl ?? null}
          label={t('profile.editName')}
          onPress={edit}
        />
        <View className="flex-1">
          {name ? <Text className="font-title text-heading text-ink">{name}</Text> : null}
          <Text className="font-body text-body text-muted">{email}</Text>
        </View>
      </View>
      <View className="gap-3">
        <PrimaryButton
          label={t(name ? 'profile.editName' : 'profile.addName')}
          onPress={edit}
          isDisabled={!profile}
        />
        <PrimaryButton
          variant="secondary"
          label={t('auth.signOut')}
          onPress={() => void auth.signOut()}
        />
      </View>
      {isEditing && profile ? <NameSheet name={name} onClose={() => setIsEditing(false)} /> : null}
    </View>
  );
}
