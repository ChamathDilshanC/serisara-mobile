/**
 * @file FontScope.test.tsx
 * @description The root view switches the fonts, and the fonts of the Paper theme, when the
 *   language changes.
 * @author ChamathDilshanC
 * @created 2026-12-22
 * @lastModified 2026-12-23
 * @module components/__tests__/FontScope
 */
import { act, render, screen } from '@testing-library/react-native';
import { vars } from 'nativewind';
import { Text } from 'react-native';
import { useTheme } from 'react-native-paper';

import { FontScope } from '@/components/FontScope';
import { fontVariables } from '@/lib/fonts';
import { i18n } from '@/lib/i18n';

jest.mock('nativewind', () => ({
  ...jest.requireActual<object>('nativewind'),
  vars: jest.fn((variables: object) => ({ variables })),
}));

/** Writes the body font of the Paper theme it gets. */
function PaperFont() {
  return <Text>{useTheme().fonts.bodyLarge.fontFamily}</Text>;
}

afterEach(async () => {
  await act(() => i18n.changeLanguage('en'));
});

test('passes the fonts of the language to its children', async () => {
  await render(
    <FontScope>
      <Text>Serisara</Text>
    </FontScope>,
  );
  expect(screen.getByText('Serisara')).toBeOnTheScreen();
  expect(vars).toHaveBeenLastCalledWith(fontVariables('en'));

  await act(() => i18n.changeLanguage('si'));
  expect(vars).toHaveBeenLastCalledWith(fontVariables('si'));
  expect(screen.getByTestId('font-scope')).toHaveStyle({ flex: 1 });
});

test('gives Paper the Material 3 theme with the fonts of the language', async () => {
  await render(
    <FontScope>
      <PaperFont />
    </FontScope>,
  );
  expect(screen.getByText('Inter_400Regular')).toBeOnTheScreen();
  await act(() => i18n.changeLanguage('ta'));
  expect(screen.getByText('NotoSansTamil_400Regular')).toBeOnTheScreen();
});
