import { useState } from 'react';
import type { Word } from '@/constants/Types';
import { usePractice } from '@/contexts/PracticeContext';
import { useWords } from '@/contexts/WordContext';
import { applyAnswer, MASTERED_STAGE, pickNextWord } from '@/utils/wordScheduler';

type Card = {
  index: number;
  foreign: string;
  cardsSinceRevision: number;
};

/** Runs a flashcard session over `pool`, which can be all of the words or some of them. */
export function useFlashcardSession(pool: Word[], options: { maxInProgress?: number } = {}) {
  const { setWords } = useWords();
  const { recordPractice } = usePractice();
  const [card, setCard] = useState<Card | null>(null);

  const pickCard = (words: Word[], now: number, current?: Word): Card | null => {
    const cardsSinceRevision = card?.cardsSinceRevision ?? 0;
    const next = pickNextWord(words, { ...options, current, cardsSinceRevision, now });
    if (!next) return null;
    return {
      index: next.index,
      foreign: next.foreign,
      cardsSinceRevision: next.stage >= MASTERED_STAGE ? 0 : cardsSinceRevision + 1,
    };
  };

  // Checks the word too, as other languages reuse the same indexes
  let word = pool.find((w) => w.index === card?.index && w.foreign === card?.foreign);

  // Nothing chosen yet, or the language changed
  if (!word && pool.length > 0) {
    const first = pickCard(pool, Date.now());
    setCard(first);
    word = pool.find((w) => w.index === first?.index);
  }

  const answer = (correct: boolean) => {
    if (!word) return;
    const now = Date.now();
    const answered = applyAnswer(word, correct, now);
    const update = (w: Word) => (w.index === answered.index ? answered : w);

    setWords((words) => words.map(update));
    recordPractice();
    setCard(pickCard(pool.map(update), now, answered));
  };

  return { word, answer };
}
