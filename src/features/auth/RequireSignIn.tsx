/**
 * @file RequireSignIn.tsx
 * @description Shows its content to signed-in users and an invitation to sign in to everybody
 *   else.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-17
 * @module features/auth/RequireSignIn
 */
import { useRouter } from 'expo-router';
import type { ReactNode } from 'react';
import { View } from 'react-native';

import { type Icon, EmptyState, Skeleton } from '@/components/ui';
import { useTranslation } from '@/lib/i18n';
import { useSession } from '@/stores/session';

interface RequireSignInProps {
  icon: Icon;
  title: string;
  /** Says what an account is good for on this screen. */
  text: string;
  children: ReactNode;
}

export function RequireSignIn({ icon, title, text, children }: RequireSignInProps) {
  const { t } = useTranslation();
  const router = useRouter();
  const status = useSession((state) => state.status);
  if (status === 'loading') {
    return (
      <View
        accessible
        accessibilityLabel={t('common.loading')}
        className="flex-1 justify-center px-screen"
      >
        <Skeleton className="h-40 rounded-card" />
      </View>
    );
  }
  if (status === 'guest') {
    return (
      <View className="flex-1 justify-center">
        <EmptyState
          icon={icon}
          title={title}
          text={text}
          action={{ label: t('auth.signIn'), onPress: () => router.push('/sign-in') }}
        />
      </View>
    );
  }
  return children;
}
