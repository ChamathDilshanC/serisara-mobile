/**
 * @file useAuthAction.ts
 * @description Runs one step of the sign-in and keeps its progress and its problem.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-22
 * @module features/auth/useAuthAction
 */
import { useMutation } from '@tanstack/react-query';

import { AuthProblem, type AuthProblemKind } from '@/lib/auth';

export interface AuthAction {
  run: (action: () => Promise<void>) => void;
  reset: () => void;
  isBusy: boolean;
  /** The last action succeeded. */
  isDone: boolean;
  problem: AuthProblemKind | null;
}

export function useAuthAction(): AuthAction {
  const { mutate, reset, isPending, isSuccess, error } = useMutation({
    mutationFn: (action: () => Promise<void>) => action(),
  });
  const problem = error instanceof AuthProblem ? error.kind : error ? 'unknown' : null;
  return { run: (action) => mutate(action), reset, isBusy: isPending, isDone: isSuccess, problem };
}
