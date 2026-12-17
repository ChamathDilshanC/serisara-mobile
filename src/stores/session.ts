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

/**
 * Connects the sign-in service to the store and to the API client.
 *
 * @param onUserChange Called when another person, or nobody, is signed in after a known user.
 * @returns The clean-up.
 */
export function startSession(onUserChange: () => void) {
  setTokenSource(auth.getToken);
  return auth.watch((user) => {
    const before = useSession.getState().user;
    // Supabase reports every renewed token. Screens only care about the person.
    if (before?.id === user?.id && useSession.getState().status !== 'loading') return;
    if (before) onUserChange();
    useSession.setState({ status: user ? 'member' : 'guest', user });
  });
}
