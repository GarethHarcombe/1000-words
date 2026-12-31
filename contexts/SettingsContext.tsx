import React, { createContext, useCallback, useContext, useMemo } from 'react';
import { usePersistedState } from '@/hooks/usePersistedState';

export type Settings = {
  /** Say each word aloud when its flashcard appears. */
  autoplay: boolean;
  /** Vibrate when an answer is marked. */
  haptics: boolean;
};

type SettingsContextValue = {
  settings: Settings;
  setSetting: (key: keyof Settings, value: boolean) => void;
};

const DEFAULT_SETTINGS: Settings = { autoplay: true, haptics: true };

const parseSettings = (stored: unknown): Settings => ({
  ...DEFAULT_SETTINGS,
  ...(stored as Partial<Settings>),
});

const SettingsContext = createContext<SettingsContextValue>({
  settings: DEFAULT_SETTINGS,
  setSetting: () => {},
});

export function SettingsProvider({ children }: React.PropsWithChildren) {
  const [settings, setSettings] = usePersistedState('settings', DEFAULT_SETTINGS, parseSettings);

  const setSetting = useCallback(
    (key: keyof Settings, value: boolean) =>
      setSettings((current) => ({ ...current, [key]: value })),
    [setSettings]
  );

  const value = useMemo(() => ({ settings, setSetting }), [settings, setSetting]);
  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
}

export const useSettings = () => useContext(SettingsContext);
