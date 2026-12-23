/**
 * @file surfaces.test.tsx
 * @description Backgrounds and panels of the Material 3 design: the screen backdrop, the colours
 *   of the weather with their fade, and the panel in each tone.
 * @author ChamathDilshanC
 * @created 2026-12-22
 * @lastModified 2026-12-23
 * @module components/ui/__tests__/surfaces
 */
import { act, render, screen } from '@testing-library/react-native';
import { Animated, Text } from 'react-native';

import { Backdrop, Panel, SkyBackground } from '@/components/ui';
import { useReducedMotion } from '@/lib/useReducedMotion';
import { skies } from '@/theme/tokens';

jest.mock('@/lib/useReducedMotion', () => ({ useReducedMotion: jest.fn(() => false) }));

type EndCallback = (result: { finished: boolean }) => void;

const hidden = { includeHiddenElements: true };
const fills = () =>
  screen
    .queryAllByTestId(/^fill:/, hidden)
    .map((element) => String(element.props.testID).slice('fill:'.length));

afterEach(() => jest.mocked(useReducedMotion).mockReturnValue(false));

describe('Backdrop', () => {
  test.each(['screen', 'welcome'] as const)(
    'the %s backdrop is a flat surface that screen readers skip',
    async (variant) => {
      await render(<Backdrop variant={variant} />);
      expect(screen.getByTestId(`backdrop-${variant}`, hidden)).toHaveProp('aria-hidden', true);
    },
  );
});

describe('SkyBackground', () => {
  test('shows one colour while the weather does not change', async () => {
    await render(<SkyBackground sky="sunny" />);
    expect(fills()).toEqual([skies.sunny]);
  });

  test('fades the new colour in over the old one, then drops the old one', async () => {
    let finish: EndCallback = () => undefined;
    const fade = {
      start: jest.fn((callback?: EndCallback) => void (finish = callback ?? finish)),
      stop: jest.fn(),
      reset: jest.fn(),
    };
    const timing = jest.spyOn(Animated, 'timing').mockReturnValue(fade);
    const { rerender } = await render(<SkyBackground sky="sunny" />);
    await rerender(<SkyBackground sky="rain" />);
    expect(fills()).toEqual([skies.sunny, skies.rain]);
    expect(timing).toHaveBeenCalledWith(expect.anything(), expect.objectContaining({ toValue: 1 }));
    await act(() => finish({ finished: true }));
    expect(fills()).toEqual([skies.rain]);
    expect(screen.getByTestId('sky-rain', hidden)).toBeOnTheScreen();
    timing.mockRestore();
  });

  test('changes at once with reduced motion', async () => {
    jest.mocked(useReducedMotion).mockReturnValue(true);
    const timing = jest.spyOn(Animated, 'timing');
    const { rerender } = await render(<SkyBackground sky="night" />);
    await rerender(<SkyBackground sky="cloudy" />);
    expect(fills()).toEqual([skies.cloudy]);
    expect(timing).not.toHaveBeenCalled();
    timing.mockRestore();
  });
});

describe('Panel', () => {
  test.each(['photo', 'surface', 'sky'] as const)(
    'draws the %s tone with its content',
    async (tone) => {
      await render(
        <Panel tone={tone}>
          <Text>Kandy</Text>
        </Panel>,
      );
      expect(screen.getByTestId(`panel-${tone}`)).toBeOnTheScreen();
      expect(screen.getByText('Kandy')).toBeOnTheScreen();
    },
  );
});
