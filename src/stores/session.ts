/**
 * @file session.ts
 * @description Who is signed in. The session itself stays inside the sign-in service.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-17
 * @module stores/session
 */
import { create } from 'zustand';

import { setTokenSource } from '@/lib/api';
import { auth, type AuthUser } from '@/lib/auth';

interface Session {
  /** `loading` lasts until the stored session has been read. */
  status: 'loading' | 'guest' | 'member';
  user: AuthUser | null;
}

export const useSession = create<Session>()(() => ({ status: 'loading', user: null }));

/** False as soon as the user signs out, also while their data is still being written. */
export const isSignedIn = (userId: string) => useSession.getState().user?.id === userId;

/**
 * Connects the sign-in service to the store and to the API client.
 *
 * @param onUserChange Called after every sign-in and sign-out, but not for the stored session at
 *   the start. `hadUser` is true if data of another person may be in memory.
 * @returns The clean-up.
 */
export function startSession(onUserChange: (hadUser: boolean) => void) {
  setTokenSource(auth.getToken);
  return auth.watch((user) => {
    const { user: before, status } = useSession.getState();
    // Supabase reports every renewed token. Screens only care about the person.
    if (before?.id === user?.id && status !== 'loading') return;
    useSession.setState({ status: user ? 'member' : 'guest', user });
    if (status !== 'loading') onUserChange(before !== null);
  });
}
