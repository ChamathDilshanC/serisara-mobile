/**
 * @file network.ts
 * @description Whether the device has a connection. Also tells TanStack Query.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-17
 * @module lib/network
 */
import NetInfo from '@react-native-community/netinfo';
import { onlineManager } from '@tanstack/react-query';
import { useSyncExternalStore } from 'react';

// By default NetInfo asks a server of Google every minute whether the internet works.
NetInfo.configure({ reachabilityShouldRun: () => false });

onlineManager.setEventListener((setOnline) =>
  // Null means "not known yet", which is no reason to warn.
  NetInfo.addEventListener((state) => setOnline(state.isConnected !== false)),
);

const subscribe = (listener: () => void) => onlineManager.subscribe(listener);
const isOnline = () => onlineManager.isOnline();

export function useIsOnline(): boolean {
  return useSyncExternalStore(subscribe, isOnline, () => true);
}
