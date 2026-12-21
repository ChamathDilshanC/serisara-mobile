/**
 * @file useLegalPage.ts
 * @description Opens the terms of use or the privacy policy, which the server publishes, in a
 *   browser inside the app.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-21
 * @module features/about/useLegalPage
 */
import * as WebBrowser from 'expo-web-browser';
import { useState } from 'react';

import { env } from '@/lib/env';
import { useLanguage } from '@/lib/i18n';
import { useOpenLink } from '@/lib/useOpenLink';

export type LegalDocument = 'terms' | 'privacy';

/**
 * @returns `open`, whether the last try failed because mock mode has no server (`isMissing`), and
 *   whether no browser could open the page (`isFailed`).
 */
export function useLegalPage() {
  const language = useLanguage();
  const [isMissing, setIsMissing] = useState(false);
  const { open: openOutside, isFailed } = useOpenLink();
  const open = async (document: LegalDocument) => {
    setIsMissing(!env.apiUrl);
    if (!env.apiUrl) return;
    const url = `${env.apiUrl}/legal/${document}?lang=${language}`;
    // Some phones have no browser that can open inside an app.
    await WebBrowser.openBrowserAsync(url).catch(() => openOutside(url));
  };
  return { open: (document: LegalDocument) => void open(document), isMissing, isFailed };
}
