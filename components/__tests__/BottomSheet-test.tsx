import React from 'react';
import { expect, it, jest } from '@jest/globals';
import renderer, { act } from 'react-test-renderer';

jest.mock('react-native-reanimated', () => ({
  __esModule: true,
  default: { View: 'View' },
  useAnimatedStyle: () => ({}),
  useSharedValue: (value: unknown) => ({ value }),
  withSpring: (value: unknown) => value,
  runOnJS: (fn: unknown) => fn,
}));
jest.mock('react-native-gesture-handler', () => {
  const gesture: any = new Proxy({}, { get: () => () => gesture });
  return {
    GestureDetector: ({ children }: { children: React.ReactNode }) => children,
    Gesture: { Pan: () => gesture },
  };
});

import BottomSheet from '../BottomSheet';

function render(props: { isBottomSheetUp: boolean; closeOnOutsidePress?: boolean }) {
  const setIsOpen = jest.fn();
  let tree!: renderer.ReactTestRenderer;
  act(() => {
    tree = renderer.create(
      <BottomSheet bottomSheetHeight={300} setIsTownPopup={setIsOpen} {...props} />
    );
  });
  setIsOpen.mockClear(); // The sheet closes itself when mounted shut
  const backdrops = tree.root.findAll((node) => node.props.accessibilityLabel === 'Close');
  return { backdrop: backdrops[0], setIsOpen };
}

it('closes when the screen outside it is tapped', () => {
  const { backdrop, setIsOpen } = render({ isBottomSheetUp: true });
  act(() => backdrop.props.onPress());
  expect(setIsOpen).toHaveBeenCalledWith(false);
});

it("doesn't cover the screen while closed", () => {
  expect(render({ isBottomSheetUp: false }).backdrop).toBeUndefined();
});

it('leaves the screen behind alone when asked to', () => {
  expect(render({ isBottomSheetUp: true, closeOnOutsidePress: false }).backdrop).toBeUndefined();
});
