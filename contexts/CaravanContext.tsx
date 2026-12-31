// contexts/CaravanContext.tsx
import React, { createContext, useCallback, useContext, useMemo } from 'react';
import { usePersistedState } from '@/hooks/usePersistedState';
import {
  ACCESSORIES,
  BODIES,
  WHEELS,
  toggleAccessoryIn,
  type AccessoryKey,
  type BodyKey,
  type WheelKey,
} from '@/components/caravan/accessories';

type CaravanContextValue = {
  accessories: AccessoryKey[];
  toggleAccessory: (key: AccessoryKey) => void;
  body: BodyKey;
  setBody: (key: BodyKey) => void;
  wheels: WheelKey;
  setWheels: (key: WheelKey) => void;
};

const CaravanContext = createContext<CaravanContextValue | undefined>(undefined);

const NO_ACCESSORIES: AccessoryKey[] = [];

// Anything saved that is no longer available is dropped
const parseAccessories = (stored: unknown) =>
  Array.isArray(stored)
    ? stored.filter((key): key is AccessoryKey => Object.hasOwn(ACCESSORIES, key))
    : NO_ACCESSORIES;
const parseBody = (stored: unknown) =>
  Object.hasOwn(BODIES, String(stored)) ? (stored as BodyKey) : 'green';
const parseWheels = (stored: unknown) =>
  Object.hasOwn(WHEELS, String(stored)) ? (stored as WheelKey) : 'grey';

export const CaravanProvider: React.FC<React.PropsWithChildren> = ({ children }) => {
  const [accessories, setAccessories] = usePersistedState(
    'caravan:accessories',
    NO_ACCESSORIES,
    parseAccessories
  );
  const [body, setBody] = usePersistedState<BodyKey>('caravan:body', 'green', parseBody);
  const [wheels, setWheels] = usePersistedState<WheelKey>('caravan:wheels', 'grey', parseWheels);

  const toggleAccessory = useCallback(
    (key: AccessoryKey) => setAccessories((worn) => toggleAccessoryIn(worn, key)),
    [setAccessories]
  );

  const value = useMemo(
    () => ({ accessories, toggleAccessory, body, setBody, wheels, setWheels }),
    [accessories, toggleAccessory, body, setBody, wheels, setWheels]
  );

  return <CaravanContext.Provider value={value}>{children}</CaravanContext.Provider>;
};

export const useCaravanAccessories = () => {
  const ctx = useContext(CaravanContext);
  if (!ctx) throw new Error('useCaravanAccessories must be used within CaravanProvider');
  return ctx;
};
