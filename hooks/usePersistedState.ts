import { useCallback, useEffect, useRef, useState, type SetStateAction } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

/**
 * State kept in AsyncStorage as JSON. `parse` turns whatever was stored into a valid value.
 * `initial` and `parse` must keep the same identity between renders.
 */
export function usePersistedState<T>(key: string, initial: T, parse: (stored: unknown) => T) {
  const [value, setValue] = useState(initial);
  const [loaded, setLoaded] = useState(false);
  // Changes made before the stored value arrives are applied again on top of it
  const early = useRef<SetStateAction<T>[]>([]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      let stored = initial;
      try {
        const raw = await AsyncStorage.getItem(key);
        if (raw) stored = parse(JSON.parse(raw));
      } catch {
        // Unreadable, so start again from the initial value
      }
      if (cancelled) return;
      setValue(early.current.reduce<T>((current, change) => apply(change, current), stored));
      early.current = [];
      setLoaded(true);
    })();
    return () => {
      cancelled = true;
    };
  }, [key, initial, parse]);

  useEffect(() => {
    if (loaded) AsyncStorage.setItem(key, JSON.stringify(value)).catch(() => {});
  }, [key, loaded, value]);

  const update = useCallback(
    (change: SetStateAction<T>) => {
      if (!loaded) early.current.push(change);
      setValue(change);
    },
    [loaded]
  );

  return [value, update] as const;
}

function apply<T>(change: SetStateAction<T>, current: T): T {
  return typeof change === 'function' ? (change as (current: T) => T)(current) : change;
}
