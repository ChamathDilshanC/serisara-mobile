/**
 * @file remote.test.ts
 * @description Saved places through the real Supabase client.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-17
 * @module features/favorites/__tests__/remote
 */
import { readFavorites, writeFavorite } from '../remote';

jest.mock('@/lib/env', () => ({
  env: { apiMode: 'live', supabaseUrl: 'http://supabase.test', supabaseKey: 'publishable' },
}));

const fetchMock = jest.spyOn(globalThis, 'fetch');
const answer = (status: number, body: object | null) =>
  fetchMock.mockImplementation(async () => new Response(body && JSON.stringify(body), { status }));
const lastUrl = () => decodeURIComponent(String(fetchMock.mock.lastCall?.[0]));

test('reads, saves and removes', async () => {
  answer(200, [{ place_id: 'p1' }]);
  expect(await readFavorites('u1')).toEqual(['p1']);
  answer(201, null);
  await writeFavorite('u1', 'p1', true);
  expect(fetchMock.mock.lastCall?.[1]).toMatchObject({ method: 'POST' });
  answer(204, null);
  await writeFavorite('u1', 'p1', false);
  expect(fetchMock.mock.lastCall?.[1]).toMatchObject({ method: 'DELETE' });
  expect(lastUrl()).toContain('user_id=eq.u1');
  expect(lastUrl()).toContain('place_id=eq.p1');
});

test.each([
  [409, 'refused', false],
  [500, 'service_unavailable', true],
])('status %i becomes %s', async (status, type, isPassing) => {
  answer(status, { message: 'No', code: 'X', details: null, hint: null });
  await expect(writeFavorite('u1', 'p1', true)).rejects.toMatchObject({ type, isPassing });
});

test('a lost connection can pass', async () => {
  fetchMock.mockRejectedValue(new TypeError('Network request failed'));
  await expect(writeFavorite('u1', 'p1', false)).rejects.toMatchObject({ type: 'network' });
});
