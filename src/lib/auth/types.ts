/**
 * @file types.ts
 * @description What the app needs from a sign-in service, and how a sign-in can fail.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-17
 * @module lib/auth/types
 */
export interface AuthUser {
  id: string;
  email: string | null;
}

export type AuthProblemKind =
  'invalidEmail' | 'wrongCode' | 'rateLimited' | 'network' | 'unavailable' | 'unknown';

/** A failed sign-in. Screens show a translated text for `kind`. */
export class AuthProblem extends Error {
  readonly kind: AuthProblemKind;

  constructor(kind: AuthProblemKind, detail: string) {
    super(detail);
    this.name = 'AuthProblem';
    this.kind = kind;
  }
}

/** The calls that can fail throw an AuthProblem. */
export interface AuthService {
  /** Reports the user once at the start and after every change. Returns the clean-up. */
  watch: (onUser: (user: AuthUser | null) => void) => () => void;
  /** A valid access token for the API, or null. */
  getToken: () => Promise<string | null>;
  sendCode: (email: string) => Promise<void>;
  verifyCode: (email: string, code: string) => Promise<void>;
  /** False until the Supabase project has a Google client. */
  hasGoogle: () => Promise<boolean>;
  /** Opens Google in a browser window. Returns false if the user closed it. */
  signInWithGoogle: () => Promise<boolean>;
  /** Ends the session on this device. Works offline too. */
  signOut: () => Promise<void>;
}
