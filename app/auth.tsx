/**
 * @file auth.tsx
 * @description Where Google sign-in returns to in a browser. Hands the address to the window that
 *   started it. On a phone, +native-intent.ts keeps this address away from the router.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-17
 * @module app/auth
 */
import { Redirect } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import { useState } from 'react';

export default function AuthReturnScreen() {
  const [{ type }] = useState(() => WebBrowser.maybeCompleteAuthSession());
  // Opened by hand there is nothing to complete.
  return type === 'success' ? null : <Redirect href="/" />;
}
