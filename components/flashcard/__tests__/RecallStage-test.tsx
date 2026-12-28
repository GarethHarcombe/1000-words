import React from 'react';
import { expect, it, jest } from '@jest/globals';
import { TextInput } from 'react-native';
import renderer, { act } from 'react-test-renderer';
import type { Word } from '@/constants/Types';

jest.mock('react-native-reanimated', () => ({
  __esModule: true,
  default: { View: 'View', Text: 'Text' },
  Easing: { out: () => 0, quad: 0 },
  useAnimatedStyle: () => ({}),
  useSharedValue: (value: unknown) => ({ value }),
  withDelay: () => 0,
  withSequence: () => 0,
  withSpring: () => 0,
  withTiming: () => 0,
}));

import RecallStage from '../stages/RecallStage';

const word: Word = {
  index: 1, foreign: 'diolch', native: 'thanks', group: '1', numCorrect: 0, streak: 0, stage: 2,
};

function renderInput(showFeedback: boolean, isCorrect = true) {
  const handlers = {
    setInput: jest.fn(),
    handleConfirmAnswer: jest.fn(),
    handleNextAfterFeedback: jest.fn(),
  };
  let tree!: renderer.ReactTestRenderer;
  act(() => {
    tree = renderer.create(
      <RecallStage
        word={word}
        input="thanks"
        showFeedback={showFeedback}
        isCorrect={isCorrect}
        {...handlers}
      />
    );
  });
  const marks = tree.root
    .findAll((n) => n.props.children === '✓' || n.props.children === '✕')
    .map((n) => n.props.children);
  return { input: tree.root.findByType(TextInput), marks: [...new Set(marks)], ...handlers };
}

it('checks the answer when Return is pressed', () => {
  const { input, handleConfirmAnswer, handleNextAfterFeedback } = renderInput(false);
  expect(input.props.submitBehavior).toBe('submit'); // Keeps the keyboard up
  act(() => input.props.onSubmitEditing());
  expect(handleConfirmAnswer).toHaveBeenCalledTimes(1);
  expect(handleNextAfterFeedback).not.toHaveBeenCalled();
});

it('moves to the next word when Return is pressed again', () => {
  const { input, handleConfirmAnswer, handleNextAfterFeedback } = renderInput(true);
  act(() => input.props.onSubmitEditing());
  expect(handleNextAfterFeedback).toHaveBeenCalledTimes(1);
  expect(handleConfirmAnswer).not.toHaveBeenCalled();
});

it('keeps the keyboard up but ignores typing while the answer is shown', () => {
  const { input } = renderInput(true);
  expect(input.props.editable).not.toBe(false);
  expect(input.props.onChangeText).toBeUndefined();
});

it('marks a right answer with a tick and a wrong one with a cross', () => {
  expect(renderInput(true, true).marks).toEqual(['✓']);
  expect(renderInput(true, false).marks).toEqual(['✕']);
  expect(renderInput(false).marks).toEqual([]);
});
