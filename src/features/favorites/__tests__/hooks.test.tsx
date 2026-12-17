/**
 * @file hooks.test.tsx
 * @description Saving is shown at once, taken back on failure, and quick taps end in the right
 *   state.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-17
 * @module features/favorites/__tests__/hooks
 */
import { QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook, waitFor } from '@testing-library/react-native';
import type { ReactNode } from 'react';

import { createQueryClient } from '@/lib/query';

import { useFavorites, useToggleFavorite } from '..';
import * as repository from '../repository';

const client = createQueryClient();

async function setUp() {
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={client}>{children}</QueryClientProvider>
  );
  const { result } = await renderHook(
    () => ({ favorites: useFavorites(), toggle: useToggleFavorite() }),
    { wrapper },
  );
  await waitFor(() => expect(client.getQueryData(['favorites'])).toBeDefined());
  return result;
}

afterEach(() => {
  jest.restoreAllMocks();
  client.clear();
});

test('a place can be saved and removed', async () => {
  const result = await setUp();
  await act(async () => result.current.toggle('a'));
  await waitFor(() => expect(result.current.favorites.has('a')).toBe(true));
  await waitFor(() => expect(client.isMutating()).toBe(0));
  await expect(repository.listFavorites()).resolves.toEqual(['a']);
  await act(async () => result.current.toggle('a'));
  await waitFor(() => expect(client.isMutating()).toBe(0));
  await expect(repository.listFavorites()).resolves.toEqual([]);
});

test('the change is visible before it is stored, and taken back on failure', async () => {
  const result = await setUp();
  let fail: (error: Error) => void = () => undefined;
  jest
    .spyOn(repository, 'setFavorite')
    .mockReturnValue(new Promise((_, reject) => (fail = reject)));
  await act(async () => result.current.toggle('b'));
  await waitFor(() => expect(result.current.favorites.has('b')).toBe(true));
  await act(async () => fail(new Error('offline')));
  await waitFor(() => expect(result.current.favorites.has('b')).toBe(false));
});

test('three quick taps leave the place saved', async () => {
  const result = await setUp();
  await act(async () => {
    result.current.toggle('c');
    result.current.toggle('c');
    result.current.toggle('c');
  });
  await waitFor(() => expect(client.isMutating()).toBe(0));
  expect(result.current.favorites.has('c')).toBe(true);
  await expect(repository.listFavorites()).resolves.toEqual(['c']);
});
