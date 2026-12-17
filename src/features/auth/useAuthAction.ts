/**
 * @file useAuthAction.ts
 * @description Runs one step of the sign-in and keeps its progress and its problem.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-17
 * @module features/auth/useAuthAction
 */
import { useMutation } from '@tanstack/react-query';

import { AuthProblem, type AuthProblemKind } from '@/lib/auth';

export interface AuthAction {
  run: (action: () => Promise<void>) => void;
  reset: () => void;
  isBusy: boolean;
  problem: AuthProblemKind | null;
}

export function useAuthAction(): AuthAction {
  const { mutate, reset, isPending, error } = useMutation({
    mutationFn: (action: () => Promise<void>) => action(),
    // Offline, TanStack Query would wait silently for a connection.
    networkMode: 'always',
  });
  const problem = error instanceof AuthProblem ? error.kind : error ? 'unknown' : null;
  return { run: (action) => mutate(action), reset, isBusy: isPending, problem };
}
