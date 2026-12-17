/**
 * @file hooks.ts
 * @description The profile of the signed-in user.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-17
 * @module features/profile/hooks
 */
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { useSession } from '@/stores/session';

import { getProfile, type Profile, saveName } from './repository';

const keyOf = (userId: string) => ['me', 'profile', userId];

/** Undefined for guests and while the profile loads. */
export function useProfile(): Profile | undefined {
  const userId = useSession((state) => state.user?.id ?? '');
  const { data } = useQuery({
    queryKey: keyOf(userId),
    queryFn: () => getProfile(userId),
    enabled: userId !== '',
  });
  return data;
}

export function useSaveName(onSaved: () => void) {
  const client = useQueryClient();
  const userId = useSession((state) => state.user?.id ?? '');
  return useMutation({
    mutationFn: (name: string) => saveName(userId, name.trim() || null),
    networkMode: 'always',
    onSuccess: async () => {
      await client.invalidateQueries({ queryKey: keyOf(userId) });
      onSaved();
    },
  });
}
