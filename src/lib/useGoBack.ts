/**
 * @file useGoBack.ts
 * @description Goes back, or home if the screen was opened by a link and there is nothing to go
 *   back to.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-17
 * @module lib/useGoBack
 */
import { useRouter } from 'expo-router';
import { useCallback } from 'react';

export function useGoBack() {
  const router = useRouter();
  return useCallback(() => {
    if (router.canGoBack()) router.back();
    else router.replace('/');
  }, [router]);
}
