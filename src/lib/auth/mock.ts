/**
 * @file mock.ts
 * @description Sign-in without a server: any email address works together with one fixed code.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-17
 * @module lib/auth/mock
 */
import { storage } from '@/lib/storage';

import { AuthProblem, type AuthService, type AuthUser } from './types';

export const MOCK_CODE = '123456';

const KEY = 'mock-user';
const USER_ID = '00000000-0000-4000-8000-00000000d3a0';

const listeners = new Set<(user: AuthUser | null) => void>();

async function readUser(): Promise<AuthUser | null> {
  const email = await storage.getItem(KEY);
  return email ? { id: USER_ID, email } : null;
}

async function changeUser(email: string | null) {
  if (email) await storage.setItem(KEY, email);
  else await storage.removeItem(KEY);
  const user = await readUser();
  listeners.forEach((listener) => listener(user));
}

export const mockAuth: AuthService = {
  watch(onUser) {
    listeners.add(onUser);
    void readUser().then(onUser);
    return () => void listeners.delete(onUser);
  },
  getToken: async () => ((await readUser()) ? 'mock-token' : null),
  sendCode: async () => undefined,
  async verifyCode(email, code) {
    if (code !== MOCK_CODE) throw new AuthProblem('wrongCode', 'Wrong code.');
    await changeUser(email);
  },
  hasGoogle: async () => true,
  async signInWithGoogle() {
    await changeUser('demo@example.com');
    return true;
  },
  signOut: () => changeUser(null),
};
