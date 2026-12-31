import React, { createContext, useCallback, useContext, useMemo } from 'react';
import { usePersistedState } from '@/hooks/usePersistedState';
import { addPractice, type PracticeLog } from '@/utils/practiceLog';

type PracticeContextValue = {
  log: PracticeLog;
  /** Call whenever a flashcard is answered. */
  recordPractice: () => void;
};

const EMPTY_LOG: PracticeLog = {};

const parseLog = (stored: unknown): PracticeLog =>
  stored && typeof stored === 'object' ? (stored as PracticeLog) : EMPTY_LOG;

const PracticeContext = createContext<PracticeContextValue>({
  log: EMPTY_LOG,
  recordPractice: () => {},
});

export function PracticeProvider({ children }: React.PropsWithChildren) {
  const [log, setLog] = usePersistedState('practice:log', EMPTY_LOG, parseLog);

  const recordPractice = useCallback(() => {
    const now = new Date();
    setLog((current) => addPractice(current, now));
  }, [setLog]);

  const value = useMemo(() => ({ log, recordPractice }), [log, recordPractice]);
  return <PracticeContext.Provider value={value}>{children}</PracticeContext.Provider>;
}

export const usePractice = () => useContext(PracticeContext);
