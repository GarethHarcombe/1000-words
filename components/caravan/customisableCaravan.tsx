// components/caravan/CustomisableCaravan.tsx
import React from 'react';
import { Image, View, StyleSheet } from 'react-native';
import {
  ACCESSORIES,
  BODIES,
  WHEELS,
  getAccessoryStyle,
  type AccessoryKey,
  type BodyKey,
  type WheelKey,
} from '@/components/caravan/accessories';

interface Props {
  size?: number;
  accessories?: AccessoryKey[];
  body?: BodyKey;
  wheels?: WheelKey;
}

// Measured on the original artwork, in which the caravan is 3750 wide and 1755 tall
const ART = { width: 3750, height: 1755, bodyHeight: 1597, wheel: 649, frontX: 476, backX: 2723 };

/** Draws the caravan across the middle of a square, which leaves room above for accessories. */
const CustomisableCaravan: React.FC<Props> = ({
  size = 180,
  accessories = [],
  body = 'green',
  wheels = 'grey',
}) => {
  const unit = size / ART.width;
  const top = (size - ART.height * unit) / 2;
  const wheelStyle = {
    position: 'absolute' as const,
    top: top + (ART.height - ART.wheel) * unit,
    width: ART.wheel * unit,
    height: ART.wheel * unit,
    zIndex: 2,
  };

  return (
    <View style={{ width: size, height: size }}>
      <Image
        source={BODIES[body].full}
        style={[styles.body, { top, width: size, height: ART.bodyHeight * unit }]}
      />
      <Image source={WHEELS[wheels].front} style={[wheelStyle, { left: ART.frontX * unit }]} />
      <Image source={WHEELS[wheels].back} style={[wheelStyle, { left: ART.backX * unit }]} />

      {accessories.map((key) => (
        <Image
          key={key}
          source={ACCESSORIES[key].image}
          style={getAccessoryStyle(key, size)}
          resizeMode="contain"
        />
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  body: { position: 'absolute', left: 0, zIndex: 1 },
});

export default CustomisableCaravan;
