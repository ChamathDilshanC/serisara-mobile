/**
 * @file drawing.test.tsx
 * @description How much is drawn again after a tap.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-17
 * @module __tests__/drawing
 */
import { screen, userEvent } from '@testing-library/react-native';
import { renderRouter } from 'expo-router/testing-library';

import { Photo } from '@/components/ui/Photo';
import { resetDevice, signInForTest } from '@/testing';

// Every card draws one photo, so the calls tell which cards were drawn.
jest.mock('@/components/ui/Photo', () => ({ Photo: jest.fn(() => null) }));

afterEach(resetDevice);

test('saving a place draws only its own card again', async () => {
  await signInForTest();
  await renderRouter('./app');
  await screen.findByRole('switch', { name: 'Save Temple of the Tooth' });
  expect(screen.getAllByRole('switch').length).toBeGreaterThan(2);
  const drawn = jest.mocked(Photo);
  drawn.mockClear();

  await userEvent.press(screen.getByRole('switch', { name: 'Save Temple of the Tooth' }));
  expect(
    await screen.findByRole('switch', { name: 'Save Temple of the Tooth', checked: true }),
  ).toBeOnTheScreen();
  expect(drawn).toHaveBeenCalledTimes(1);
});
