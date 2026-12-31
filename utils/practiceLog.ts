/** Flashcards answered on each day, keyed by local date (YYYY-MM-DD). */
export type PracticeLog = Record<string, number>;

export type PracticeDay = {
  key: string;
  initial: string;
  name: string;
  practised: boolean;
};

const DAY_NAMES = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

export function dayKey(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function addPractice(log: PracticeLog, date: Date): PracticeLog {
  const key = dayKey(date);
  return { ...log, [key]: (log[key] ?? 0) + 1 };
}

/** The Monday to Sunday week that `now` falls in. */
export function getPracticeWeek(log: PracticeLog, now: Date): PracticeDay[] {
  const daysSinceMonday = (now.getDay() + 6) % 7;
  return DAY_NAMES.map((name, i) => {
    // Counting in calendar days rather than milliseconds copes with the clocks changing
    const date = new Date(now.getFullYear(), now.getMonth(), now.getDate() - daysSinceMonday + i);
    const key = dayKey(date);
    return { key, name, initial: name[0], practised: (log[key] ?? 0) > 0 };
  });
}
