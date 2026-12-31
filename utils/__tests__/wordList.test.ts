import { expect, test } from '@jest/globals';
import type { Word } from '@/constants/Types';
import { listSeenWords } from '../wordList';

const word = (foreign: string, native: string, stage: number, streak = 0): Word => ({
  index: 0, group: '0', numCorrect: 0, foreign, native, stage, streak,
});
const words = [
  word('tŷ', 'house', 1, 2),
  word('afal', 'apple', 1),
  word('ci', 'dog', 3),
  word('newydd', 'new', 0),
];
const list = (query: string, sort: 'alphabetical' | 'progress') =>
  listSeenWords(words, query, sort).map((w) => w.foreign);

test('sorts the words seen so far', () => {
  expect(list('', 'alphabetical')).toEqual(['afal', 'ci', 'tŷ']);
  expect(list('', 'progress')).toEqual(['ci', 'tŷ', 'afal']);
});

test('searches both languages, ignoring accents, case and stray spaces', () => {
  expect(list('TY ', 'progress')).toEqual(['tŷ']);
  expect(list('apple', 'progress')).toEqual(['afal']);
  expect(list('new', 'progress')).toEqual([]);
});
