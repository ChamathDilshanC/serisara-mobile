/**
 * @file glass.test.tsx
 * @description Backgrounds and glass of the redesign: the screen backdrop, the skies of the
 *   weather with their fade, and the glass panel with and without blur.
 * @author ChamathDilshanC
 * @created 2026-12-22
 * @lastModified 2026-12-22
 * @module components/ui/__tests__/glass
 */
import { act, render, screen } from '@testing-library/react-native';
import { Animated, Platform, Text } from 'react-native';

import { Backdrop, GlassPanel, SkyBackground } from '@/components/ui';
import { useReducedMotion } from '@/lib/useReducedMotion';
import { backdrop, skies, welcome } from '@/theme/tokens';

jest.mock('@/lib/useReducedMotion', () => ({ useReducedMotion: jest.fn(() => false) }));

// Plain views that say what they would draw.
jest.mock('expo-linear-gradient', () => {
  const { View } = jest.requireActual<typeof import('react-native')>('react-native');
  return {
    LinearGradient: ({ colors, ...props }: { colors: string[] }) => (
      <View {...props}>
        <View testID={`gradient:${colors.join(',')}`} />
      </View>
    ),
  };
});
jest.mock('expo-blur', () => {
  const { View } = jest.requireActual<typeof import('react-native')>('react-native');
  return { BlurView: () => <View testID="blur" /> };
});

type EndCallback = (result: { finished: boolean }) => void;

const hidden = { includeHiddenElements: true };
const gradients = () =>
  screen
    .queryAllByTestId(/^gradient:/, hidden)
    .map((element) => String(element.props.testID).slice('gradient:'.length).split(','));

afterEach(() => jest.mocked(useReducedMotion).mockReturnValue(false));

describe('Backdrop', () => {
  test('is a pale sky behind the screen that screen readers skip', async () => {
    await render(<Backdrop />);
    expect(gradients()).toEqual([backdrop]);
    expect(screen.getByTestId('backdrop-screen', hidden)).toHaveProp('aria-hidden', true);
  });

  test('has more sky on the welcome screens', async () => {
    await render(<Backdrop variant="welcome" />);
    expect(gradients()).toEqual([welcome]);
  });
});

describe('SkyBackground', () => {
  test('shows one sky while it does not change', async () => {
    await render(<SkyBackground sky="sunny" />);
    expect(gradients()).toEqual([skies.sunny]);
  });

  test('fades the new sky in over the old one, then drops the old one', async () => {
    let finish: EndCallback = () => undefined;
    const fade = {
      start: jest.fn((callback?: EndCallback) => void (finish = callback ?? finish)),
      stop: jest.fn(),
      reset: jest.fn(),
    };
    const timing = jest.spyOn(Animated, 'timing').mockReturnValue(fade);
    const { rerender } = await render(<SkyBackground sky="sunny" />);
    await rerender(<SkyBackground sky="rain" />);
    expect(gradients()).toEqual([skies.sunny, skies.rain]);
    expect(timing).toHaveBeenCalledWith(expect.anything(), expect.objectContaining({ toValue: 1 }));
    await act(() => finish({ finished: true }));
    expect(gradients()).toEqual([skies.rain]);
    expect(screen.getByTestId('sky-rain', hidden)).toBeOnTheScreen();
    timing.mockRestore();
  });

  test('changes at once with reduced motion', async () => {
    jest.mocked(useReducedMotion).mockReturnValue(true);
    const timing = jest.spyOn(Animated, 'timing');
    const { rerender } = await render(<SkyBackground sky="night" />);
    await rerender(<SkyBackground sky="cloudy" />);
    expect(gradients()).toEqual([skies.cloudy]);
    expect(timing).not.toHaveBeenCalled();
    timing.mockRestore();
  });
});

describe('GlassPanel', () => {
  test.each(['photo', 'light', 'sky'] as const)(
    'draws the %s tone with its content',
    async (tone) => {
      await render(
        <GlassPanel tone={tone}>
          <Text>Kandy</Text>
        </GlassPanel>,
      );
      expect(screen.getByTestId(`glass-${tone}`)).toBeOnTheScreen();
      expect(screen.getByText('Kandy')).toBeOnTheScreen();
    },
  );

  test('blurs on iOS, where it is cheap', async () => {
    await render(
      <GlassPanel>
        <Text>Kandy</Text>
      </GlassPanel>,
    );
    expect(screen.queryAllByTestId('blur', hidden)).toHaveLength(1);
  });

  test('does not blur on Android, where it is slow', async () => {
    const os = jest.replaceProperty(Platform, 'OS', 'android');
    await render(
      <GlassPanel tone="light">
        <Text>Kandy</Text>
      </GlassPanel>,
    );
    expect(screen.queryAllByTestId('blur', hidden)).toHaveLength(0);
    expect(screen.getByText('Kandy')).toBeOnTheScreen();
    os.restore();
  });
});
