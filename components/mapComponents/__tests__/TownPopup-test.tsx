import React from 'react';
import { Text } from 'react-native';
import { expect, it, jest } from '@jest/globals';
import renderer, { act } from 'react-test-renderer';

// Animations finish at once, so closing unmounts straight away
jest.mock('react-native-reanimated', () => ({
  __esModule: true,
  default: { View: 'View' },
  Easing: { in: () => 0, cubic: 0 },
  interpolate: () => 0,
  runOnJS: (fn: any) => fn,
  useAnimatedStyle: () => ({}),
  useSharedValue: (value: unknown) => ({ value }),
  withSpring: (value: unknown) => value,
  withTiming: (value: unknown, _config: unknown, done?: (finished: boolean) => void) => {
    done?.(true);
    return value;
  },
}));

import TownPopup from '../TownPopup';

const props = {
  onClose: jest.fn(),
  origin: { x: 50, y: 80, size: 20 },
  container: { w: 400, h: 800 },
};

function popup(isOpen: boolean) {
  return (
    <TownPopup isOpen={isOpen} {...props}>
      <Text>Conwy</Text>
    </TownPopup>
  );
}

const shows = (tree: renderer.ReactTestRenderer) =>
  tree.root.findAll((n) => n.props.children === 'Conwy' && n.type === Text).length > 0;

it('shows the town while open, and closes when the map behind is tapped', () => {
  let tree!: renderer.ReactTestRenderer;
  act(() => {
    tree = renderer.create(popup(true));
  });
  expect(shows(tree)).toBe(true);

  const backdrop = tree.root.find((n) => n.props.accessibilityLabel === 'Close');
  act(() => backdrop.props.onPress());
  expect(props.onClose).toHaveBeenCalled();
});

it('goes once it has shrunk back into the town', () => {
  let tree!: renderer.ReactTestRenderer;
  act(() => {
    tree = renderer.create(popup(true));
  });
  act(() => tree.update(popup(false)));
  expect(shows(tree)).toBe(false);
});

it('shows nothing until opened', () => {
  let tree!: renderer.ReactTestRenderer;
  act(() => {
    tree = renderer.create(popup(false));
  });
  expect(shows(tree)).toBe(false);
  act(() => tree.update(popup(true)));
  expect(shows(tree)).toBe(true);
});
