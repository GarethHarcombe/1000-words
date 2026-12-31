import React, { useState } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import Colors from '@/constants/Colors';
import CustomisableCaravan from '@/components/caravan/customisableCaravan';
import {
  ACCESSORIES,
  BODIES,
  WHEELS,
  type AccessoryKey,
  type BodyKey,
  type WheelKey,
} from '@/components/caravan/accessories';
import { ItemGrid } from '@/components/profile/ItemGrid';
import { PartCarousel, type Part } from '@/components/profile/PartCarousel';
import { ProfileHeader } from '@/components/profile/ProfileHeader';
import { useCaravanAccessories } from '@/contexts/CaravanContext';

type PartKey = 'body' | 'accessories' | 'wheels';

const keysOf = <K extends string>(record: Record<K, unknown>) => Object.keys(record) as K[];

const ACCESSORY_ITEMS = keysOf<AccessoryKey>(ACCESSORIES).map((key) => ({
  key,
  label: ACCESSORIES[key].label,
  image: ACCESSORIES[key].image,
}));
const BODY_ITEMS = keysOf<BodyKey>(BODIES).map((key) => ({
  key,
  label: BODIES[key].label,
  image: BODIES[key].full,
}));
const WHEEL_ITEMS = keysOf<WheelKey>(WHEELS).map((key) => ({
  key,
  label: WHEELS[key].label,
  image: WHEELS[key].front,
}));

export default function CaravanScreen() {
  const insets = useSafeAreaInsets();
  const window = useWindowDimensions();
  const { accessories, toggleAccessory, body, setBody, wheels, setWheels } =
    useCaravanAccessories();
  const [part, setPart] = useState<PartKey>('accessories');

  // Kept small enough on short screens to leave room for the grid
  const caravanSize = Math.min(window.width - 48, Math.max(190, window.height - 480), 420);

  const parts: Part<PartKey>[] = [
    { key: 'body', label: 'Colour', image: BODIES[body].full, aspect: 3750 / 1597 },
    { key: 'accessories', label: 'Accessories', image: ACCESSORIES.wings.image, aspect: 0.965 },
    { key: 'wheels', label: 'Wheels', image: WHEELS[wheels].front, aspect: 1 },
  ];

  return (
    <View style={[styles.screen, { paddingTop: insets.top + 8 }]}>
      <View style={styles.column}>
        <ProfileHeader title="My caravan" subtitle="Customise" showBack />

        {/* The bottom of the caravan's square is empty, so it is left out */}
        <View style={[styles.caravan, { height: caravanSize * 0.78 }]}>
          <CustomisableCaravan
            size={caravanSize}
            accessories={accessories}
            body={body}
            wheels={wheels}
          />
        </View>

        <View style={styles.parts}>
          <PartCarousel parts={parts} selected={part} onSelect={setPart} />
        </View>
      </View>

      <View style={styles.items}>
        <View style={[styles.column, styles.fill]}>
          {/* Keyed so that each part's items start from the top */}
          {part === 'body' && (
            <ItemGrid
              key="body"
              items={BODY_ITEMS}
              selected={[body]}
              onPress={setBody}
              paddingBottom={insets.bottom}
            />
          )}
          {part === 'accessories' && (
            <ItemGrid
              key="accessories"
              items={ACCESSORY_ITEMS}
              selected={accessories}
              onPress={toggleAccessory}
              paddingBottom={insets.bottom}
            />
          )}
          {part === 'wheels' && (
            <ItemGrid
              key="wheels"
              items={WHEEL_ITEMS}
              selected={[wheels]}
              onPress={setWheels}
              paddingBottom={insets.bottom}
            />
          )}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: Colors.light.background },
  column: { width: '100%', maxWidth: 500, alignSelf: 'center' },
  fill: { flex: 1 },
  caravan: { alignItems: 'center', marginTop: 12 },
  parts: {
    marginHorizontal: 16,
    paddingVertical: 14,
    borderTopWidth: 1,
    borderColor: Colors.light.backgroundGrey,
  },
  items: { flex: 1, backgroundColor: Colors.light.backgroundGrey },
});
