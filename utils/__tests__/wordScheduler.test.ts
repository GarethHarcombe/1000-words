import { describe, expect, it } from '@jest/globals';
import type { Word } from '@/constants/Types';
import {
  applyAnswer, MISSED_REVIEW_GAP, pickNextWord, repairWord, REVIEW_GAPS, REVISION_EVERY,
} from '../wordScheduler';

const NOW = 1_800_000_000_000;
const word = (over: Partial<Word> = {}): Word => ({
  index: 0, foreign: 'agored', native: 'open', group: '1', numCorrect: 0, streak: 0, stage: 0, ...over,
});
const mastered = (over: Partial<Word> = {}) => word({ stage: 3, reviewLevel: 0, nextDue: NOW, ...over });

describe('learning', () => {
  it('takes seven correct answers to master a word', () => {
    let w = word();
    const stages = Array.from({ length: 7 }, () => (w = applyAnswer(w, true, NOW)).stage);
    expect(stages).toEqual([1, 1, 1, 2, 2, 2, 3]);
    expect(w).toMatchObject({ streak: 0, reviewLevel: 0, nextDue: NOW + REVIEW_GAPS[0] });
  });

  it('resets the streak but not the stage on a mistake', () => {
    expect(applyAnswer(word({ stage: 2, streak: 2 }), false, NOW)).toMatchObject({ stage: 2, streak: 0 });
  });

  it('does not change the word it is given', () => {
    const w = Object.freeze(word({ stage: 1, streak: 1 }));
    expect(applyAnswer(w, true, NOW)).not.toBe(w);
  });
});

describe('revision', () => {
  it('lengthens the gap each time, up to the longest', () => {
    let w = mastered();
    let now = NOW;
    const gaps = Array.from({ length: 7 }, () => {
      w = applyAnswer(w, true, now);
      const gap = w.nextDue! - now;
      now = w.nextDue!;
      return gap;
    });
    expect(gaps).toEqual([...REVIEW_GAPS.slice(1), REVIEW_GAPS[5], REVIEW_GAPS[5]]);
  });

  it('keeps a missed word mastered and brings it back sooner', () => {
    const missed = applyAnswer(mastered({ reviewLevel: 4 }), false, NOW);
    expect(missed).toMatchObject({ stage: 3, reviewLevel: 2, nextDue: NOW + MISSED_REVIEW_GAP });

    const missedAgain = applyAnswer(missed, false, missed.nextDue!);
    expect(missedAgain).toMatchObject({ stage: 3, reviewLevel: 2 });

    const now = missedAgain.nextDue!;
    expect(applyAnswer(missedAgain, true, now)).toMatchObject({
      reviewLevel: 2, reviewMissed: false, nextDue: now + REVIEW_GAPS[2],
    });
  });

  it('never drops below the first level', () => {
    expect(applyAnswer(mastered(), false, NOW).reviewLevel).toBe(0);
  });

  it('does not lengthen the gap for revising early', () => {
    expect(applyAnswer(mastered({ reviewLevel: 1, nextDue: NOW + 1 }), true, NOW)).toMatchObject({
      reviewLevel: 1, nextDue: NOW + REVIEW_GAPS[1],
    });
  });
});

describe('pickNextWord', () => {
  const learning = [1, 2, 3].map((index) => word({ index, stage: 1, nextDue: NOW }));

  it('limits revision while there are words to learn', () => {
    const words = [mastered({ index: 9 }), ...learning];
    const pick = (cardsSinceRevision: number) => pickNextWord(words, { cardsSinceRevision, now: NOW })!.stage;
    expect(pick(REVISION_EVERY - 2)).toBe(1);
    expect(pick(REVISION_EVERY - 1)).toBe(3);
  });

  it('does not interrupt learning with revision that is not due', () => {
    const words = [mastered({ index: 9, nextDue: NOW + 1 }), ...learning];
    expect(pickNextWord(words, { cardsSinceRevision: 50, now: NOW })!.stage).toBe(1);
  });

  it('revises the soonest due once everything is mastered', () => {
    const words = [3, 1, 2].map((d) => mastered({ index: d, nextDue: NOW + d }));
    expect(pickNextWord(words, { cardsSinceRevision: 0, now: NOW })!.index).toBe(1);
    expect(pickNextWord(words, { current: words[1], cardsSinceRevision: 0, now: NOW })!.index).toBe(2);
  });

  it('respects the limit on words in progress', () => {
    const words = [word({ index: 8 }), ...learning.map((w) => ({ ...w, nextDue: NOW + 5 }))];
    const pick = (maxInProgress?: number) =>
      pickNextWord(words, { cardsSinceRevision: 0, maxInProgress, now: NOW })!.stage;
    expect(pick(3)).toBe(1);
    expect(pick()).toBe(0);
  });

  it('repeats a word only when it is the only one', () => {
    const only = word({ stage: 1 });
    expect(pickNextWord([only], { current: only, cardsSinceRevision: 0, now: NOW })).toBe(only);
    expect(pickNextWord([], { cardsSinceRevision: 0, now: NOW })).toBeUndefined();
  });
});

it('repairs words stuck at recall with a full streak', () => {
  expect(repairWord(word({ stage: 2, streak: 5 }))).toMatchObject({ stage: 3, streak: 0 });
  expect(repairWord(word({ stage: 2, streak: 2 }))).toMatchObject({ stage: 2, streak: 2 });
});
