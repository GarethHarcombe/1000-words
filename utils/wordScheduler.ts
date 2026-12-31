import type { Word } from '@/constants/Types';

/**
 * The one set of rules for scoring answers and choosing the next word, shared by every
 * flashcard screen.
 *
 * Stages: 0 new, 1 multiple choice, 2 recall, 3 mastered. A mastered word never leaves stage 3:
 * it comes back for revision at growing gaps, and a mistake only brings it back sooner.
 */

const SECOND = 1000;
const MINUTE = 60 * SECOND;
const DAY = 24 * 60 * MINUTE;

export const MASTERED_STAGE = 3;
export const STREAK_TO_ADVANCE = 3;

/** Wait before a word is asked again, by stage and then by streak. */
const LEARNING_GAPS: Record<number, number[]> = {
  1: [3 * SECOND, 6 * SECOND, 10 * SECOND],
  2: [1 * MINUTE, 2 * MINUTE, 4 * MINUTE],
};
const WRONG_GAP = 10 * SECOND;

/** Wait before a mastered word is revised, by review level. */
export const REVIEW_GAPS = [1, 3, 7, 14, 30, 60].map((days) => days * DAY);
export const MISSED_REVIEW_GAP = 10 * MINUTE;
const MISSED_LEVEL_DROP = 2;

/** While there are words left to learn, at most one card in this many is revision. */
export const REVISION_EVERY = 5;

/** New words come first until this many are being learned. */
const MIN_IN_PROGRESS = 3;

export function applyAnswer(word: Word, correct: boolean, now: number): Word {
  if (word.stage >= MASTERED_STAGE) return applyReview(word, correct, now);

  if (!correct) {
    return { ...word, streak: 0, lastSeen: now, nextDue: now + WRONG_GAP };
  }

  const streak = word.streak + 1;
  // A new word only has to be seen once
  const advances = word.stage === 0 || streak >= STREAK_TO_ADVANCE;
  const stage = advances ? word.stage + 1 : word.stage;

  if (stage === MASTERED_STAGE) {
    return {
      ...word,
      stage,
      streak: 0,
      reviewLevel: 0,
      reviewMissed: false,
      lastSeen: now,
      nextDue: now + REVIEW_GAPS[0],
    };
  }

  const nextStreak = advances ? 0 : streak;
  return {
    ...word,
    stage,
    streak: nextStreak,
    lastSeen: now,
    nextDue: now + LEARNING_GAPS[stage][nextStreak],
  };
}

function applyReview(word: Word, correct: boolean, now: number): Word {
  const level = word.reviewLevel ?? 0;

  if (!correct) {
    return {
      ...word,
      // Another miss before it has been put right doesn't cost any more levels
      reviewLevel: word.reviewMissed ? level : Math.max(0, level - MISSED_LEVEL_DROP),
      reviewMissed: true,
      lastSeen: now,
      nextDue: now + MISSED_REVIEW_GAP,
    };
  }

  // Only remembering it after the full gap earns a longer one
  const earnsLevel = !word.reviewMissed && isDue(word, now);
  const reviewLevel = earnsLevel ? Math.min(level + 1, REVIEW_GAPS.length - 1) : level;
  return {
    ...word,
    reviewLevel,
    reviewMissed: false,
    lastSeen: now,
    nextDue: now + REVIEW_GAPS[reviewLevel],
  };
}

type PickOptions = {
  current?: Word;
  /** Cards shown since the last revision card. */
  cardsSinceRevision: number;
  /** Stop adding new words once this many are being learned. */
  maxInProgress?: number;
  now: number;
};

export function pickNextWord(
  words: Word[],
  { current, cardsSinceRevision, maxInProgress = Infinity, now }: PickOptions
): Word | undefined {
  const others = words.filter((w) => w.index !== current?.index);
  if (others.length === 0) return words[0];

  const fresh = others.filter((w) => w.stage === 0);
  const learning = others.filter((w) => w.stage > 0 && w.stage < MASTERED_STAGE);
  const mastered = others.filter((w) => w.stage >= MASTERED_STAGE);
  const inProgress = words.filter((w) => w.stage > 0 && w.stage < MASTERED_STAGE).length;

  const revision = soonest(mastered);
  if (revision && isDue(revision, now) && cardsSinceRevision >= REVISION_EVERY - 1) {
    return revision;
  }

  if (fresh.length > 0 && inProgress < Math.min(MIN_IN_PROGRESS, maxInProgress)) {
    return randomFrom(fresh);
  }

  const learningWord = soonest(learning);
  if (learningWord && isDue(learningWord, now)) return learningWord;
  if (fresh.length > 0 && inProgress < maxInProgress) return randomFrom(fresh);

  // Nothing is due, so ask something early
  return learningWord ?? revision ?? randomFrom(fresh);
}

/** Fixes words left at recall with a full streak by an old bug, which should be mastered. */
export function repairWord(word: Word): Word {
  return word.stage === 2 && word.streak >= STREAK_TO_ADVANCE
    ? { ...word, stage: MASTERED_STAGE, streak: 0 }
    : word;
}

/** Forgets everything learnt about a word. */
export function resetWord({ index, foreign, native, group }: Word): Word {
  return { index, foreign, native, group, numCorrect: 0, streak: 0, stage: 0 };
}

/** Words with no due date, such as those saved before dates were stored, count as due. */
function isDue(word: Word, now: number) {
  return (word.nextDue ?? 0) <= now;
}

/** The word that has been due the longest, or will be due first. Ties are broken at random. */
function soonest(words: Word[]): Word | undefined {
  if (words.length === 0) return undefined;
  const earliest = Math.min(...words.map((w) => w.nextDue ?? 0));
  return randomFrom(words.filter((w) => (w.nextDue ?? 0) === earliest));
}

function randomFrom<T>(items: T[]): T {
  return items[Math.floor(Math.random() * items.length)];
}
