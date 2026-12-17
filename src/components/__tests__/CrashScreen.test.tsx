/**
 * @file CrashScreen.test.tsx
 * @description The screen after an error while drawing.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-17
 * @module components/__tests__/CrashScreen
 */
import { render, screen, userEvent } from '@testing-library/react-native';

import { CrashScreen } from '@/components/CrashScreen';
import { reportError } from '@/lib/monitoring';

jest.mock('@/lib/monitoring');

test('reports the error once and offers another try', async () => {
  const error = new Error('bug');
  const retry = jest.fn(async () => undefined);
  await render(<CrashScreen error={error} retry={retry} />);
  expect(screen.getByRole('alert')).toHaveTextContent(/Serisara has a problem/);
  expect(screen.queryByText(/bug/)).toBeNull();
  expect(reportError).toHaveBeenCalledTimes(1);
  expect(reportError).toHaveBeenCalledWith(error);
  await userEvent.press(screen.getByRole('button', { name: 'Try again' }));
  expect(retry).toHaveBeenCalledTimes(1);
});
