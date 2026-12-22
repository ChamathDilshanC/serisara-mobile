/**
 * @file otp.test.tsx
 * @description The code input: one box per digit, typing, deleting, pasting, autofill, the states
 *   and their motion.
 * @author ChamathDilshanC
 * @created 2026-12-22
 * @lastModified 2026-12-22
 * @module components/ui/__tests__/otp.test
 */
import { act, fireEvent, render, screen, userEvent } from '@testing-library/react-native';
import { type ComponentProps, useState } from 'react';
import { Animated, Platform } from 'react-native';

import { OtpInput } from '@/components/ui';
import { useReducedMotion } from '@/lib/useReducedMotion';

jest.mock('@/lib/useReducedMotion', () => ({ useReducedMotion: jest.fn(() => false) }));

type Props = Partial<ComponentProps<typeof OtpInput>>;

function Harness(props: Props) {
  const [value, setValue] = useState('');
  return <OtpInput label="Code" hint="6 digits" value={value} onChange={setValue} {...props} />;
}

const hidden = { includeHiddenElements: true } as const;
const field = () => screen.getByLabelText('Code');
const filled = () => screen.queryAllByTestId('otp-slot-filled', hidden).length;

afterEach(() => {
  jest.restoreAllMocks();
  jest.mocked(useReducedMotion).mockReturnValue(false);
});

test('shows one box per digit and keeps only digits', async () => {
  await render(<Harness />);
  expect(screen.getAllByTestId('otp-slot', hidden)).toHaveLength(6);
  await userEvent.type(field(), '1a2 3');
  expect(filled()).toBe(3);
  expect(field()).toHaveDisplayValue('123');
});

test('takes a pasted code with spaces or dashes, and no more digits than boxes', async () => {
  const change = jest.fn();
  await render(<OtpInput label="Code" value="" onChange={change} />);
  await fireEvent.changeText(field(), ' 123-456 ');
  expect(change).toHaveBeenLastCalledWith('123456');
  await fireEvent.changeText(field(), '12345678');
  expect(change).toHaveBeenLastCalledWith('123456');
});

test('backspace empties the box before the caret', async () => {
  await render(<Harness />);
  await userEvent.type(field(), '1234');
  await userEvent.type(field(), '{Backspace}');
  expect(filled()).toBe(3);
  expect(field()).toHaveDisplayValue('123');
});

test('the caret waits in the next empty box while the field has the focus', async () => {
  await render(<Harness />);
  expect(screen.queryByTestId('otp-caret', hidden)).toBeNull();
  await userEvent.type(field(), '12');
  // Typing ends with leaving the field, so the test comes back to it.
  await fireEvent(field(), 'focus');
  expect(screen.getByTestId('otp-caret', hidden)).toBeTruthy();
  expect(screen.getAllByTestId('otp-slot', hidden)).toHaveLength(4);
  await fireEvent(field(), 'blur');
  expect(screen.queryByTestId('otp-caret', hidden)).toBeNull();
});

test('asks the system for a one-time code: Mail on iOS, the autofill service on Android', async () => {
  const { rerender } = await render(<Harness />);
  expect(field()).toHaveProp('textContentType', 'oneTimeCode');
  expect(field()).toHaveProp('autoComplete', 'one-time-code');
  jest.replaceProperty(Platform, 'OS', 'android');
  await rerender(<Harness />);
  expect(field()).toHaveProp('autoComplete', 'sms-otp');
  expect(field()).toHaveProp('inputMode', 'numeric');
});

test('names the field, reads the hint, and reads an error at once', async () => {
  const { rerender } = await render(<Harness />);
  expect(field()).toHaveAccessibleName('Code');
  expect(field()).toHaveProp('accessibilityHint', '6 digits');
  await rerender(<Harness error="This code is wrong or too old." />);
  expect(screen.getByRole('alert')).toHaveTextContent('This code is wrong or too old.');
  expect(field()).toHaveProp('accessibilityHint', 'This code is wrong or too old.');
  await rerender(<Harness success="Code accepted." />);
  expect(screen.queryByRole('alert')).toBeNull();
  expect(screen.getByText('Code accepted.')).toBeOnTheScreen();
});

test('an error shakes the boxes once, and not with reduced motion', async () => {
  const timing = jest.spyOn(Animated, 'timing');
  const shakes = () => timing.mock.calls.filter(([, config]) => config.duration === 320).length;
  const { rerender } = await render(<Harness />);
  await rerender(<Harness error="Wrong" />);
  expect(shakes()).toBe(1);
  await rerender(<Harness error="Wrong" />);
  expect(shakes()).toBe(1);

  jest.mocked(useReducedMotion).mockReturnValue(true);
  await rerender(<Harness />);
  await rerender(<Harness error="Wrong again" />);
  expect(shakes()).toBe(1);
});

test('new digits roll in, and simply appear with reduced motion', async () => {
  const timing = jest.spyOn(Animated, 'timing');
  const rolls = () => timing.mock.calls.filter(([, config]) => config.duration === 280).length;
  const { unmount } = await render(<Harness />);
  await userEvent.type(field(), '12');
  expect(rolls()).toBe(2);
  await unmount();

  jest.mocked(useReducedMotion).mockReturnValue(true);
  await render(<Harness />);
  await userEvent.type(field(), '34');
  expect(rolls()).toBe(2);
  await act(async () => undefined);
});

test('a disabled field takes no input', async () => {
  await render(<Harness isDisabled />);
  expect(field()).toHaveProp('editable', false);
  expect(filled()).toBe(0);
});
