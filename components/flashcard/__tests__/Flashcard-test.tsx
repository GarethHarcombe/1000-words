import React, { useState } from 'react';
import { afterEach, beforeEach, expect, it, jest } from '@jest/globals';
import renderer, { act } from 'react-test-renderer';
import * as Haptics from 'expo-haptics';
import type { Word } from '@/constants/Types';

jest.mock('react-native-reanimated', () => ({
  __esModule: true,
  default: {},
  Easing: {},
  useAnimatedStyle: () => ({}),
  useSharedValue: (value: unknown) => ({ value }),
  withDelay: () => 0,
  withSequence: () => 0,
  withSpring: () => 0,
  withTiming: () => 0,
}));
jest.mock('expo-haptics', () => ({
  notificationAsync: jest.fn(() => Promise.resolve()),
  NotificationFeedbackType: { Success: 'success', Error: 'error' },
}));
jest.mock('../common/SoundManager', () => ({ usePlayWord: () => ({ playAudioWord: jest.fn() }) }));
jest.mock('../info/InfoBottomSheet', () => () => null);
jest.mock('../common/InfoButton', () => () => null);
jest.mock('../common/Confetti', () => () => null);
jest.mock('../stages/IntroductionStage', () => () => null);
jest.mock('../stages/MultipleChoiceStage', () => () => null);
jest.mock('../stages/RecallStage', () => () => null);
jest.mock('@/contexts/UserContext', () => ({
  LANGUAGE_NAMES: { welsh: 'Welsh' },
  useUserContext: () => ({ language: 'welsh' }),
}));

// Every render of the progress bar, to catch a frame drawn with the last card's state
const barRenders: { word: string; result: unknown; width: string; bar: any }[] = [];
jest.mock('../common/ProgressBar', () => ({
  __esModule: true,
  STAGE_BAR: { width: 55, height: 15, gap: 8 },
  default: (props: any) => {
    barRenders.push({
      word: props.word.foreign,
      result: props.result,
      width: props.widthInterpolated.__getValue(),
      bar: props.widthInterpolated,
    });
    return null;
  },
}));

let controls: any;
jest.mock('../common/StageControls', () => (props: any) => {
  controls = props;
  return null;
});

import Flashcard from '../Flashcard';

const makeWord = (index: number, foreign: string, native: string, stage: number): Word => ({
  index, foreign, native, group: '1', numCorrect: 0, streak: 0, stage,
});
const newWord = makeWord(1, 'helo', 'hello', 0);
const seenWord = makeWord(2, 'diolch', 'thanks', 1);
const otherSeenWord = makeWord(3, 'nos da', 'good night', 1);
const FILLERS: string[] = [];

function Session({ first, next }: { first: Word; next: Word }) {
  const [word, setWord] = useState(first);
  return (
    <Flashcard
      word={word}
      fillerAnswers={FILLERS}
      onCorrectAnswer={() => setWord(next)}
      onFalseAnswer={() => setWord(next)}
    />
  );
}

beforeEach(() => {
  jest.useFakeTimers();
  barRenders.length = 0;
  (Haptics.notificationAsync as jest.Mock).mockClear();
});

afterEach(() => {
  jest.useRealTimers();
});

it('moves from a new word to a seen one without stale feedback or haptics', () => {
  act(() => {
    renderer.create(<Session first={newWord} next={seenWord} />);
  });
  act(() => controls.handleConfirmAnswer());
  act(() => {
    jest.advanceTimersByTime(1000);
  });

  const seenRenders = barRenders.filter((r) => r.word === seenWord.foreign);
  expect(seenRenders.length).toBeGreaterThan(0);
  for (const render of seenRenders) {
    expect(render).toMatchObject({ result: null, width: '10%' });
  }
  expect(Haptics.notificationAsync).not.toHaveBeenCalled();
});

it("doesn't show the last word's progress on the next word", () => {
  act(() => {
    renderer.create(<Session first={seenWord} next={otherSeenWord} />);
  });
  act(() => controls.handleConfirmAnswer(seenWord.native));
  act(() => {
    jest.advanceTimersByTime(1000); // Let the bar fill to the answer's streak
  });
  const answeredBar = barRenders[barRenders.length - 1].bar;
  expect(answeredBar.__getValue()).toBe('40%');
  act(() => controls.handleNextAfterFeedback());

  const nextRenders = barRenders.filter((r) => r.word === otherSeenWord.foreign);
  expect(nextRenders.length).toBeGreaterThan(0);
  for (const render of nextRenders) {
    expect(render.width).toBe('10%');
  }
  // Resetting the bar still on screen would redraw it before the new word is drawn
  expect(answeredBar.__getValue()).toBe('40%');
});
