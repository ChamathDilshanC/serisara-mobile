/**
 * @file drawing.test.tsx
 * @description How much is drawn again after a tap.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-23
 * @module __tests__/drawing
 */
import { screen, userEvent } from '@testing-library/react-native';
import { renderRouter } from 'expo-router/testing-library';

import { Photo } from '@/components/ui/Photo';
import { resetDevice, signInForTest } from '@/testing';

// Every card draws its photos, so the calls tell which cards were drawn.
jest.mock('@/components/ui/Photo', () => ({ Photo: jest.fn(() => null) }));

afterEach(resetDevice);

test('saving a place draws only its own card again', async () => {
  await signInForTest();
  await renderRouter('./app');
  await userEvent.press(
    await screen.findByRole('button', { name: /^Temple of the Tooth/, expanded: false }),
  );
  await screen.findByRole('switch', { name: 'Save Temple of the Tooth' });
  // Its two photos have arrived, so nothing else is loading.
  await screen.findByRole('button', { name: 'Photo 2 of 2' });
  expect(screen.getAllByRole('button', { name: /^Details, / }).length).toBeGreaterThan(2);
  const drawn = jest.mocked(Photo);
  drawn.mockClear();

  await userEvent.press(screen.getByRole('switch', { name: 'Save Temple of the Tooth' }));
  expect(
    await screen.findByRole('switch', { name: 'Save Temple of the Tooth', checked: true }),
  ).toBeOnTheScreen();
  // The card and its copy in the loop draw its two photos again; no other card is drawn.
  const urls = drawn.mock.calls.map(([props]) => props.url);
  expect(urls).toHaveLength(4);
  expect(new Set(urls).size).toBe(2);
});
