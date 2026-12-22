/**
 * @file intro.tsx
 * @description The intro, at the first start and from Profile. It ends at sign-in, or where it was
 *   opened for someone who is signed in already.
 * @author ChamathDilshanC
 * @created 2026-12-22
 * @lastModified 2026-12-22
 * @module app/intro
 */
import { useRouter } from 'expo-router';

import { Intro, markIntroSeen } from '@/features/onboarding';
import { useGoBack } from '@/lib/useGoBack';
import { useSession } from '@/stores/session';

export default function IntroScreen() {
  const router = useRouter();
  const goBack = useGoBack();
  const isMember = useSession((state) => state.status === 'member');
  const finish = () => {
    markIntroSeen();
    if (isMember) goBack();
    else router.replace('/sign-in');
  };
  return <Intro onDone={finish} />;
}
