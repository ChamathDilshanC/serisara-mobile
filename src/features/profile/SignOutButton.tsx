/**
 * @file SignOutButton.tsx
 * @description Signs out and removes the user's data from the device. Asks first if changes would
 *   be lost.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-21
 * @module features/profile/SignOutButton
 */
import { useState } from 'react';

import { ConfirmSheet, PrimaryButton } from '@/components/ui';
import { auth } from '@/lib/auth';
import { useTranslation } from '@/lib/i18n';
import { clearPersonalData, countPending } from '@/lib/offline';
import { useExploreSearch } from '@/stores/exploreSearch';
import { useSession } from '@/stores/session';
import { useTripDraft } from '@/stores/tripDraft';

export function SignOutButton() {
  const { t } = useTranslation();
  const userId = useSession((state) => state.user?.id ?? '');
  const [pending, setPending] = useState(0);

  const signOut = async () => {
    // In this order the sync has stopped before its data goes away.
    await auth.signOut();
    await clearPersonalData(userId);
    useTripDraft.getState().clear();
    useExploreSearch.getState().reset();
  };
  const ask = async () => {
    const count = await countPending(userId);
    if (count > 0) setPending(count);
    else await signOut();
  };
  return (
    <>
      <PrimaryButton variant="secondary" label={t('auth.signOut')} onPress={() => void ask()} />
      {pending > 0 ? (
        <ConfirmSheet
          title={t('profile.unsentTitle')}
          text={t('profile.unsentText', { changes: pending })}
          confirmLabel={t('profile.unsentConfirm')}
          cancelLabel={t('common.cancel')}
          onConfirm={() => void signOut()}
          onClose={() => setPending(0)}
        />
      ) : null}
    </>
  );
}
