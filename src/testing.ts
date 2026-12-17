/**
 * @file testing.ts
 * @description Helpers for tests that need a signed-in user or look into the device's storage.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-17
 * @module testing
 */
import { act } from '@testing-library/react-native';

import { api, setTokenSource } from '@/lib/api';
import { auth, MOCK_CODE } from '@/lib/auth';
import { getDatabase, transaction } from '@/lib/offline';
import { useSession } from '@/stores/session';

const TABLES = ['packs', 'pack_places', 'trips', 'favorites', 'outbox'];

/** The ID of the made-up account of mock mode. */
export const TEST_USER = '00000000-0000-4000-8000-00000000d3a0';

/** Signs in with the made-up account. Call it before the app is rendered. */
export const signInForTest = () => auth.verifyCode('traveller@example.com', MOCK_CODE);

/** Signs in and deletes the trips that earlier tests left with the mock server. */
export async function signInToEmptyAccount() {
  await signInForTest();
  setTokenSource(auth.getToken);
  const { data } = await api.GET('/v1/trips');
  for (const { id } of data?.trips ?? []) {
    await api.DELETE('/v1/trips/{trip_id}', { params: { path: { trip_id: id } } });
  }
}

/** Signs out and empties the database. */
export async function resetDevice() {
  await act(async () => {
    await auth.signOut();
    // The app of the last test no longer listens, and the next one starts from the beginning.
    useSession.setState({ status: 'loading', user: null });
  });
  await transaction(async (database) => {
    for (const table of TABLES) await database.runAsync(`delete from ${table}`);
  });
}

/** Everything in the database as one text. */
export async function readDevice(): Promise<string> {
  const database = await getDatabase();
  const rows = await Promise.all(
    TABLES.map((table) => database.getAllAsync(`select * from ${table}`)),
  );
  return JSON.stringify(rows);
}
