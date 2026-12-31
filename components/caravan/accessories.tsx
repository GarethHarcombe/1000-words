// components/caravan/accessories.tsx
import type { ImageSourcePropType, ImageStyle } from 'react-native';

/** Where an accessory goes. The caravan can wear one accessory in each slot. */
export type AccessorySlot = 'wings' | 'surf' | 'bags';

type Accessory = {
  label: string;
  slot: AccessorySlot;
  image: ImageSourcePropType;
  /** Position within the square caravan container, as fractions of its size. */
  place: { left: number; top: number; width: number; height: number };
};

const WINGS = { left: 0.49, top: 0.1, width: 0.47, height: 0.49 };
const SURF = { left: 0.05, top: 0.14, width: 0.9, height: 0.16 };
const SUITCASES = { left: 0.2, top: -0.02, width: 0.5, height: 0.3 };
const LUGGAGE = { left: 0.24, top: 0.068, width: 0.5, height: 0.213 };

// In the order they are shown. 'wings', 'surf' and 'suitcases' are saved on people's devices
// from before there were colours to choose from, so those keys must not change.
export const ACCESSORIES = {
  suitcases: {
    label: 'Suitcases',
    slot: 'bags',
    image: require('@/assets/images/caravan-parts/suitcases.png'),
    place: SUITCASES,
  },
  luggage: {
    label: 'Luggage pile',
    slot: 'bags',
    image: require('@/assets/images/caravan-parts/luggage.png'),
    place: LUGGAGE,
  },
  wings: {
    label: 'White wings',
    slot: 'wings',
    image: require('@/assets/images/caravan-parts/wings-white.png'),
    place: WINGS,
  },
  'wings-green': {
    label: 'Green wings',
    slot: 'wings',
    image: require('@/assets/images/caravan-parts/wings-green.png'),
    place: WINGS,
  },
  'luggage-yellow': {
    label: 'Yellow luggage pile',
    slot: 'bags',
    image: require('@/assets/images/caravan-parts/luggage-yellow.png'),
    place: LUGGAGE,
  },
  surf: {
    label: 'Surfboards',
    slot: 'surf',
    image: require('@/assets/images/caravan-parts/surf.png'),
    place: SURF,
  },
  'suitcases-blue': {
    label: 'Blue suitcases',
    slot: 'bags',
    image: require('@/assets/images/caravan-parts/suitcases-blue.png'),
    place: SUITCASES,
  },
  'wings-gold': {
    label: 'Gold wings',
    slot: 'wings',
    image: require('@/assets/images/caravan-parts/wings-gold.png'),
    place: WINGS,
  },
  'surf-blue': {
    label: 'Blue surfboards',
    slot: 'surf',
    image: require('@/assets/images/caravan-parts/surf-blue.png'),
    place: SURF,
  },
  'suitcases-yellow': {
    label: 'Yellow suitcases',
    slot: 'bags',
    image: require('@/assets/images/caravan-parts/suitcases-yellow.png'),
    place: SUITCASES,
  },
  'luggage-blue': {
    label: 'Blue luggage pile',
    slot: 'bags',
    image: require('@/assets/images/caravan-parts/luggage-blue.png'),
    place: LUGGAGE,
  },
  'surf-yellow': {
    label: 'Yellow surfboards',
    slot: 'surf',
    image: require('@/assets/images/caravan-parts/surf-yellow.png'),
    place: SURF,
  },
} satisfies Record<string, Accessory>;

export type AccessoryKey = keyof typeof ACCESSORIES;

/** `full` is the detailed caravan; `shell` is the simpler one that drives around the map. */
export const BODIES = {
  green: {
    label: 'Green caravan',
    full: require('@/assets/images/caravan-parts/body-green.png'),
    shell: require('@/assets/images/caravan-parts/shell-green.png'),
  },
  blue: {
    label: 'Blue caravan',
    full: require('@/assets/images/caravan-parts/body-blue.png'),
    shell: require('@/assets/images/caravan-parts/shell-blue.png'),
  },
  rose: {
    label: 'Rose caravan',
    full: require('@/assets/images/caravan-parts/body-rose.png'),
    shell: require('@/assets/images/caravan-parts/shell-rose.png'),
  },
  yellow: {
    label: 'Yellow caravan',
    full: require('@/assets/images/caravan-parts/body-yellow.png'),
    shell: require('@/assets/images/caravan-parts/shell-yellow.png'),
  },
};

export type BodyKey = keyof typeof BODIES;

export const WHEELS = {
  grey: {
    label: 'Grey wheels',
    front: require('@/assets/images/caravan-parts/wheel-front-grey.png'),
    back: require('@/assets/images/caravan-parts/wheel-back-grey.png'),
  },
  cream: {
    label: 'Cream wheels',
    front: require('@/assets/images/caravan-parts/wheel-front-cream.png'),
    back: require('@/assets/images/caravan-parts/wheel-back-cream.png'),
  },
  blue: {
    label: 'Blue wheels',
    front: require('@/assets/images/caravan-parts/wheel-front-blue.png'),
    back: require('@/assets/images/caravan-parts/wheel-back-blue.png'),
  },
  rose: {
    label: 'Rose wheels',
    front: require('@/assets/images/caravan-parts/wheel-front-rose.png'),
    back: require('@/assets/images/caravan-parts/wheel-back-rose.png'),
  },
};

export type WheelKey = keyof typeof WHEELS;

/** Takes the accessory off if it is on; otherwise puts it on in place of any other in its slot. */
export function toggleAccessoryIn(worn: AccessoryKey[], key: AccessoryKey): AccessoryKey[] {
  if (worn.includes(key)) return worn.filter((k) => k !== key);
  const { slot } = ACCESSORIES[key];
  return [...worn.filter((k) => ACCESSORIES[k].slot !== slot), key];
}

/** Placement is relative to the caravan container size so it scales nicely. */
export function getAccessoryStyle(key: AccessoryKey, size: number): ImageStyle {
  const { place, slot } = ACCESSORIES[key];
  return {
    position: 'absolute',
    left: size * place.left,
    top: size * place.top,
    width: size * place.width,
    height: size * place.height,
    zIndex: slot === 'wings' ? 31 : 3, // wings go over the body and everything on the roof
  };
}
