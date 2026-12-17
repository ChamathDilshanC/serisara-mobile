/**
 * @file repository.test.ts
 * @description Reads and changes the profile through the real Supabase client.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-17
 * @module features/profile/__tests__/repository
 */
import { getProfile, saveName } from '../repository';

jest.mock('@/lib/env', () => ({
  env: { apiMode: 'live', supabaseUrl: 'http://supabase.test', supabaseKey: 'publishable' },
}));

const fetchMock = jest.spyOn(globalThis, 'fetch');
const answer = (status: number, body: object) =>
  fetchMock.mockImplementation(async () => new Response(JSON.stringify(body), { status }));

test('reads the own row', async () => {
  answer(200, { display_name: 'Nimal', avatar_url: null });
  expect(await getProfile('u1')).toEqual({ name: 'Nimal', photoUrl: null });
  expect(String(fetchMock.mock.lastCall?.[0])).toContain('id=eq.u1');
});

test('a refusal by the database is an error', async () => {
  answer(406, { code: 'PGRST116', message: 'No rows', details: null, hint: null });
  await expect(getProfile('u1')).rejects.toBeTruthy();
  await expect(saveName('u1', 'Nimal')).rejects.toBeTruthy();
});

test('changes only the name', async () => {
  answer(200, { id: 'u1' });
  await saveName('u1', null);
  expect(fetchMock.mock.lastCall?.[1]).toMatchObject({
    method: 'PATCH',
    body: JSON.stringify({ display_name: null }),
  });
});
