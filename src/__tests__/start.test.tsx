/**
 * @file start.test.tsx
 * @description The app renders through Expo Router.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-17
 * @module __tests__/start
 */
import { renderRouter, screen } from 'expo-router/testing-library';

test('the start screen opens', async () => {
  await renderRouter('./app');
  expect(await screen.findByRole('header', { name: 'Serisara' })).toBeOnTheScreen();
});
