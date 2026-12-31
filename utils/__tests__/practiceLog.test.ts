import { expect, test } from '@jest/globals';
import { addPractice, dayKey, getPracticeWeek } from '../practiceLog';

const practised = (log: Record<string, number>, now: Date) =>
  getPracticeWeek(log, now).filter((day) => day.practised).map((day) => day.name);

test('counts the cards answered on each day', () => {
  let log = addPractice({}, new Date(2026, 0, 5, 9));
  log = addPractice(log, new Date(2026, 0, 5, 23, 59));
  log = addPractice(log, new Date(2026, 0, 6, 0, 1));
  expect(log).toEqual({ '2026-01-05': 2, '2026-01-06': 1 });
});

test('runs from Monday to Sunday, including when today is Sunday', () => {
  const sunday = new Date(2026, 0, 4, 12);
  const week = getPracticeWeek({}, sunday);
  expect(week.map((day) => day.initial).join('')).toBe('MTWTFSS');
  expect(week[0].key).toBe('2025-12-29');
  expect(week[6].key).toBe(dayKey(sunday));
});

test('leaves out practice from other weeks', () => {
  const log = { '2026-01-04': 3, '2026-01-05': 1, '2026-01-07': 2, '2026-01-12': 1 };
  expect(practised(log, new Date(2026, 0, 8))).toEqual(['Monday', 'Wednesday']);
});

test('gives seven different days when the clocks change', () => {
  // The UK clocks go forward on 29 March 2026 and back on 25 October 2026
  for (const now of [new Date(2026, 2, 29, 23, 30), new Date(2026, 9, 25, 0, 30)]) {
    expect(new Set(getPracticeWeek({}, now).map((day) => day.key)).size).toBe(7);
  }
});
