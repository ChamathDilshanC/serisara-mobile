/**
 * @file _layout.tsx
 * @description Root of the app: fonts, splash screen and the navigation stack.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-17
 * @module app/_layout
 */
import '../global.css';
import '@/lib/i18n';

import { Inter_400Regular, Inter_500Medium, Inter_600SemiBold } from '@expo-google-fonts/inter';
import { Poppins_600SemiBold } from '@expo-google-fonts/poppins';
import { QueryClientProvider } from '@tanstack/react-query';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect, useState } from 'react';

import { OfflineFrame } from '@/components/OfflineFrame';
import { useSync } from '@/features/sync';
import { createQueryClient, watchAppFocus } from '@/lib/query';
import { startSession } from '@/stores/session';

void SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [queryClient] = useState(createQueryClient);
  const [loaded, error] = useFonts({
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Poppins_600SemiBold,
  });
  // Without its fonts the app is still usable in the system font.
  const ready = loaded || error !== null;

  useEffect(() => {
    if (ready) void SplashScreen.hideAsync();
  }, [ready]);

  useEffect(watchAppFocus, []);

  // Keys that start with "me" hold data of the signed-in user.
  useEffect(
    () =>
      startSession((hadUser) => {
        if (hadUser) queryClient.removeQueries({ queryKey: ['me'] });
        // What was refused to a guest may work now.
        void queryClient.resetQueries({ predicate: ({ state }) => state.status === 'error' });
      }),
    [queryClient],
  );

  if (!ready) return null;
  return (
    <QueryClientProvider client={queryClient}>
      <Sync />
      <OfflineFrame>
        <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: 'white' } }} />
      </OfflineFrame>
    </QueryClientProvider>
  );
}

/** A component of its own, because the sync needs the query client from above it. */
function Sync() {
  useSync();
  return null;
}
