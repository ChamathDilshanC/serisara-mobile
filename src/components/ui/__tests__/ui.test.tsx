/**
 * @file ui.test.tsx
 * @description Behaviour and accessibility of the shared components.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-23
 * @module components/ui/__tests__/ui
 */
import { fireEvent, render, screen, userEvent } from '@testing-library/react-native';
import { AccessibilityInfo, Animated, StyleSheet, Text } from 'react-native';

import {
  EmptyState,
  ErrorState,
  FilterChip,
  Panel,
  HeartIcon,
  HomeIcon,
  IconCircleButton,
  Logo,
  MorphCard,
  Photo,
  PrimaryButton,
  SearchBar,
  SectionHeader,
  SegmentedControl,
  Skeleton,
  StarIcon,
  StatChip,
  TabBar,
} from '@/components/ui';

const press = (element: Parameters<typeof userEvent.press>[0]) => userEvent.press(element);

test('Logo is read as the name and keeps its shape', async () => {
  await render(<Logo height={40} />);
  const { width } = StyleSheet.flatten(screen.getByRole('img', { name: 'Serisara' }).props.style);
  expect(width / 40).toBeCloseTo(5, 1);
});

describe('MorphCard', () => {
  const props = {
    title: 'Diyaluma Falls',
    subtitle: 'Badulla',
    description: 'A tall waterfall with rock pools.',
    photoUrls: ['https://photos.example.test/1.jpg', 'https://photos.example.test/2.jpg'],
    stats: [
      { value: '4.8', label: 'Rating' },
      { value: '3 h', label: 'Visit' },
      { value: 'Waterfall', label: 'Kind', isRestOnly: true },
    ],
    actionLabel: 'Details',
    onAction: jest.fn(),
    onToggle: jest.fn(),
    accessibilityLabel: 'Diyaluma Falls, Badulla, Rating 4.8 of 5',
    openHint: 'Shows more about the place',
    photoLabels: {
      previous: 'Previous photo',
      next: 'Next photo',
      page: (index: number, count: number) => `Photo ${index} of ${count}`,
    },
    width: 306,
    height: 434,
  };

  test('the card opens and closes, and the button leads on, as two buttons', async () => {
    await render(<MorphCard {...props} isOpen={false} />);
    const card = screen.getByRole('button', { name: props.accessibilityLabel, expanded: false });
    await press(card);
    expect(props.onToggle).toHaveBeenCalledTimes(1);
    expect(props.onAction).not.toHaveBeenCalled();
    await press(screen.getByRole('button', { name: 'Details, Diyaluma Falls' }));
    expect(props.onAction).toHaveBeenCalledTimes(1);
  });

  test('the photos can be browsed only while the card is open', async () => {
    const { rerender } = await render(<MorphCard {...props} isOpen={false} />);
    expect(screen.queryByRole('button', { name: 'Next photo' })).toBeNull();
    await rerender(<MorphCard {...props} isOpen />);
    expect(screen.getByRole('button', { name: props.accessibilityLabel, expanded: true }));
    expect(screen.getByRole('button', { name: 'Photo 1 of 2', selected: true })).toBeOnTheScreen();
    await press(screen.getByRole('button', { name: 'Next photo' }));
    expect(screen.getByRole('button', { name: 'Photo 2 of 2', selected: true })).toBeOnTheScreen();
    await press(screen.getByRole('button', { name: 'Next photo' }));
    expect(screen.getByRole('button', { name: 'Photo 1 of 2', selected: true })).toBeOnTheScreen();
    await press(screen.getByRole('button', { name: 'Previous photo' }));
    expect(screen.getByRole('button', { name: 'Photo 2 of 2', selected: true })).toBeOnTheScreen();
  });

  test('a card with one photo has no controls for photos', async () => {
    await render(<MorphCard {...props} photoUrls={['https://photos.example.test/1.jpg']} isOpen />);
    expect(screen.queryByRole('button', { name: 'Next photo' })).toBeNull();
  });
});

test('a photo that cannot be loaded is replaced', async () => {
  await render(<Photo url="https://photos.example.test/a.jpg" label="A waterfall" />);
  const image = screen.getByLabelText('A waterfall');
  await fireEvent(image, 'error', { nativeEvent: { error: 'gone' } });
  expect(screen.queryByLabelText('A waterfall')).toBeNull();
});

test('Panel shows its content', async () => {
  await render(
    <Panel>
      <Text>On a photo</Text>
    </Panel>,
  );
  expect(screen.getByText('On a photo')).toBeOnTheScreen();
});

describe('IconCircleButton', () => {
  test('a plain button has no on or off state', async () => {
    const onPress = jest.fn();
    await render(<IconCircleButton icon={HeartIcon} label="Back" onPress={onPress} />);
    await press(screen.getByRole('button', { name: 'Back' }));
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  test('a disabled button does nothing', async () => {
    const onPress = jest.fn();
    await render(
      <IconCircleButton
        icon={HeartIcon}
        label="Save"
        isOn
        isDisabled
        tone="plain"
        onPress={onPress}
      />,
    );
    await press(screen.getByRole('switch', { name: 'Save', checked: true, disabled: true }));
    expect(onPress).not.toHaveBeenCalled();
  });
});

describe('SearchBar', () => {
  const common = { placeholder: 'Search places', filterLabel: 'Filters', onFilter: jest.fn() };

  test('as a button it opens the search', async () => {
    const onOpen = jest.fn();
    await render(<SearchBar {...common} onOpen={onOpen} />);
    await press(screen.getByRole('search', { name: 'Search places' }));
    expect(onOpen).toHaveBeenCalledTimes(1);
    await press(screen.getByRole('button', { name: 'Filters' }));
    expect(common.onFilter).toHaveBeenCalledTimes(1);
  });

  test('as a field it reports the text', async () => {
    const onChangeText = jest.fn();
    await render(<SearchBar {...common} value="" onChangeText={onChangeText} hasActiveFilters />);
    await fireEvent.changeText(screen.getByLabelText('Search places'), 'Ella');
    expect(onChangeText).toHaveBeenCalledWith('Ella');
  });
});

test('FilterChip announces whether it is selected', async () => {
  const onPress = jest.fn();
  await render(
    <>
      <FilterChip label="Popular" isSelected onPress={onPress} />
      <FilterChip label="Nearby" isSelected={false} onPress={onPress} />
    </>,
  );
  expect(screen.getByRole('radio', { name: 'Popular', checked: true })).toBeOnTheScreen();
  await press(screen.getByRole('radio', { name: 'Nearby', checked: false }));
  expect(onPress).toHaveBeenCalledTimes(1);
});

test('SectionHeader has an action only if given', async () => {
  const onPress = jest.fn();
  const { rerender } = await render(<SectionHeader title="Popular places" />);
  expect(screen.getByRole('header', { name: 'Popular places' })).toBeOnTheScreen();
  expect(screen.queryByRole('button')).toBeNull();
  await rerender(<SectionHeader title="Popular places" action={{ label: 'View all', onPress }} />);
  await press(screen.getByRole('button', { name: 'View all' }));
  expect(onPress).toHaveBeenCalledTimes(1);
});

test('StatChip reads its label instead of the bare number', async () => {
  await render(<StatChip icon={StarIcon} text="4.5" label="Rating 4.5 of 5" />);
  expect(screen.getByLabelText('Rating 4.5 of 5')).toBeOnTheScreen();
  expect(screen.getByText('4.5')).toBeOnTheScreen();
});

describe('PrimaryButton', () => {
  test('works once, and not while busy', async () => {
    const onPress = jest.fn();
    const { rerender } = await render(<PrimaryButton label="Add to trip" onPress={onPress} />);
    await press(screen.getByRole('button', { name: 'Add to trip' }));
    await rerender(<PrimaryButton label="Add to trip" onPress={onPress} isBusy />);
    await press(screen.getByRole('button', { name: 'Add to trip', busy: true, disabled: true }));
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  test('the second form is a button too', async () => {
    await render(
      <PrimaryButton
        label="Directions"
        variant="secondary"
        icon={StarIcon}
        isDisabled
        onPress={jest.fn()}
      />,
    );
    expect(screen.getByRole('button', { name: 'Directions', disabled: true })).toBeOnTheScreen();
  });
});

test('TabBar marks the active tab', async () => {
  const onPress = jest.fn();
  await render(
    <TabBar
      bottomInset={0}
      items={[
        { key: 'home', label: 'Home', icon: HomeIcon, isActive: true, onPress },
        { key: 'saved', label: 'Saved', icon: HeartIcon, isActive: false, onPress },
      ]}
    />,
  );
  expect(screen.getByRole('tab', { name: 'Home', selected: true })).toBeOnTheScreen();
  await press(screen.getByRole('tab', { name: 'Saved', selected: false }));
  expect(onPress).toHaveBeenCalledTimes(1);
});

test('Skeleton is hidden from screen readers', async () => {
  await render(<Skeleton className="h-4 w-4" />);
  expect(screen.root).toHaveProp('aria-hidden', true);
});

describe('the pulse of a Skeleton', () => {
  const pulse = { start: jest.fn(), stop: jest.fn(), reset: jest.fn() };
  beforeEach(() => jest.spyOn(Animated, 'loop').mockReturnValue(pulse));
  afterEach(() => jest.restoreAllMocks());

  test('starts once, and not again when the screen renders again', async () => {
    const { rerender, unmount } = await render(<Skeleton className="h-4" />);
    await rerender(<Skeleton className="h-5" />);
    expect(pulse.start).toHaveBeenCalledTimes(1);
    expect(pulse.stop).not.toHaveBeenCalled();
    await unmount();
    expect(pulse.stop).toHaveBeenCalledTimes(1);
  });

  test('stops if the user wants less motion', async () => {
    jest.spyOn(AccessibilityInfo, 'isReduceMotionEnabled').mockResolvedValue(true);
    await render(<Skeleton />);
    expect(pulse.stop).toHaveBeenCalledTimes(1);
    expect(pulse.start).toHaveBeenCalledTimes(1);
  });

  test('leaves the classes to a view inside, because the animated one can ignore them', async () => {
    await render(<Skeleton className="h-4" />);
    expect(screen.root?.props.className).toBeUndefined();
    expect(JSON.stringify(screen.toJSON())).toContain('bg-surface-container-highest h-4');
  });
});

describe('messages', () => {
  test('EmptyState offers its action', async () => {
    const onPress = jest.fn();
    await render(
      <EmptyState icon={HeartIcon} title="Nothing saved" action={{ label: 'Explore', onPress }} />,
    );
    await press(screen.getByRole('button', { name: 'Explore' }));
    expect(onPress).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole('alert')).toBeNull();
  });

  test('ErrorState is announced and shows its note', async () => {
    await render(<ErrorState title="No connection" text="Check it." note="Request req-1" />);
    expect(screen.getByRole('alert')).toHaveTextContent('No connectionCheck it.');
    expect(screen.getByText('Request req-1')).toBeOnTheScreen();
    expect(screen.queryByRole('button')).toBeNull();
  });
});

test('SegmentedControl is a group of radio buttons', async () => {
  const onChange = jest.fn();
  const options = [
    { value: 5, label: '5 km' },
    { value: 10, label: '10 km' },
  ];
  await render(
    <SegmentedControl label="Distance" options={options} value={10} onChange={onChange} />,
  );
  expect(screen.getByRole('radio', { name: '10 km', checked: true })).toBeOnTheScreen();
  await press(screen.getByRole('radio', { name: '5 km', checked: false }));
  expect(onChange).toHaveBeenCalledWith(5);
});
