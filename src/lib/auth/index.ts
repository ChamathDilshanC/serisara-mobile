/**
 * @file index.ts
 * @description Sign-in: Supabase in live mode, a made-up account in mock mode.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-17
 * @module lib/auth/index
 */
import { env } from '@/lib/env';

import { liveAuth } from './live';
import { mockAuth } from './mock';
import type { AuthService } from './types';

export { MOCK_CODE } from './mock';
export { AuthProblem, type AuthProblemKind, type AuthUser } from './types';

export const auth: AuthService = env.apiMode === 'mock' ? mockAuth : liveAuth;
