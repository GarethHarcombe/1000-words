import type { Word } from '@/constants/Types';

export type WordSort = 'alphabetical' | 'progress';

/** Lower case without accents, so that "ty" finds "tŷ". */
const simplify = (text: string) =>
  text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();

/** The words seen so far that match `query` in either language, in the order chosen. */
export function listSeenWords(words: Word[], query: string, sort: WordSort): Word[] {
  const search = simplify(query);
  const alphabetical = (a: Word, b: Word) => a.foreign.localeCompare(b.foreign);
  const mostProgress = (a: Word, b: Word) =>
    b.stage - a.stage || b.streak - a.streak || alphabetical(a, b);

  return words
    .filter(
      (w) =>
        w.stage > 0 && (simplify(w.foreign).includes(search) || simplify(w.native).includes(search))
    )
    .sort(sort === 'alphabetical' ? alphabetical : mostProgress);
}
