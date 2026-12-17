/**
 * @file netinfo.ts
 * @description A device that always has a connection. Tests change it with the onlineManager of
 *   TanStack Query.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-17
 * @module __mocks__/@react-native-community/netinfo
 */
type Listener = (state: { isConnected: boolean | null }) => void;

const NetInfo = {
  configure: () => undefined,
  addEventListener(listener: Listener) {
    listener({ isConnected: true });
    return () => undefined;
  },
};

export default NetInfo;
