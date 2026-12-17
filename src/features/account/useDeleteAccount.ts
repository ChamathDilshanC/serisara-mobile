/**
 * @file useDeleteAccount.ts
 * @description The two requests that delete the account, and which step of the screen they lead
 *   to.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-17
 * @module features/account/useDeleteAccount
 */
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';

import { api, ApiError, unwrap } from '@/lib/api';

import { eraseDevice } from './eraseDevice';

export interface DeletionProblem {
  kind: 'wrongCode' | 'rateLimited' | 'network' | 'signedOut' | 'unavailable' | 'unknown';
  /** How long to wait, for `rateLimited`. */
  minutes: number;
}

const DEFAULT_WAIT_S = 60;

export function toDeletionProblem(error: Error | null): DeletionProblem | null {
  if (!error) return null;
  if (!(error instanceof ApiError)) return { kind: 'unknown', minutes: 0 };
  const minutes = Math.max(1, Math.ceil((error.retryAfterS ?? DEFAULT_WAIT_S) / 60));
  const kindOf = (): DeletionProblem['kind'] => {
    if (error.type === 'network' || error.type === 'timeout') return 'network';
    if (error.type === 'invalid_code') return 'wrongCode';
    if (error.status === 429) return 'rateLimited';
    if (error.status === 401) return 'signedOut';
    return error.isPassing ? 'unavailable' : 'unknown';
  };
  return { kind: kindOf(), minutes };
}

export function useDeleteAccount() {
  const client = useQueryClient();
  const [sent, setSent] = useState({ count: 0, to: '' });

  const send = useMutation({
    mutationFn: (_email: string) => unwrap(api.POST('/v1/me/deletion-code')),
    onSuccess: (_, email) => setSent(({ count }) => ({ count: count + 1, to: email })),
  });
  const remove = useMutation({
    // Safe to repeat: the API confirms the deletion again if its first answer got lost.
    mutationFn: async (code: string) => {
      await unwrap(api.DELETE('/v1/me', { body: { code } }));
      await eraseDevice();
      // Screens below this one may still show what was just deleted. They do not have to be
      // up to date before the result is shown.
      void client.resetQueries();
    },
  });

  return {
    step: remove.isSuccess ? 'done' : sent.count > 0 ? 'code' : 'explain',
    /** Number of codes sent so far, and the address, which is gone as soon as the user is. */
    sent,
    /** The API knows the address. It is passed only to be shown. */
    sendCode: (email: string) => {
      remove.reset();
      send.mutate(email);
    },
    isSending: send.isPending,
    deleteAccount: (code: string) => {
      send.reset();
      remove.mutate(code);
    },
    isDeleting: remove.isPending,
    /** Call it when the user changes the code. */
    forgetProblem: remove.reset,
    problem: toDeletionProblem(remove.error ?? send.error),
  } as const;
}
