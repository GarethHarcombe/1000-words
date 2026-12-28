// components/mapComponents/ZoomControls.tsx
import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, type SharedValue } from 'react-native-reanimated';
import Feather from '@expo/vector-icons/Feather';
import Colors from '@/constants/Colors';

type Props = {
  scale: SharedValue<number>;
  minScale: number;
  maxScale: number;
  onZoomIn: () => void;
  onZoomOut: () => void;
};

const BUTTON_SIZE = 36;
const DISABLED_OPACITY = 0.3;
// Scales within this of a limit count as being at it (animations and clamps aren't exact).
const EPSILON = 1e-3;

/** Map-style "+ / −" zoom buttons. Each button dims when the map is at that zoom limit. */
export function ZoomControls({ scale, minScale, maxScale, onZoomIn, onZoomOut }: Props) {
  const zoomInStyle = useAnimatedStyle(() => ({
    opacity: scale.value >= maxScale - EPSILON ? DISABLED_OPACITY : 1,
  }));
  const zoomOutStyle = useAnimatedStyle(() => ({
    opacity: scale.value <= minScale + EPSILON ? DISABLED_OPACITY : 1,
  }));

  return (
    <View style={styles.container}>
      <Pressable
        onPress={onZoomIn}
        accessibilityRole="button"
        accessibilityLabel="Zoom in"
        hitSlop={{ top: 6, left: 6, right: 6 }}
        style={({ pressed }) => [styles.button, pressed && styles.pressed]}
      >
        <Animated.View style={zoomInStyle}>
          <Feather name="plus" size={20} color={Colors.light.darkBackground} />
        </Animated.View>
      </Pressable>

      <View style={styles.divider} />

      <Pressable
        onPress={onZoomOut}
        accessibilityRole="button"
        accessibilityLabel="Zoom out"
        hitSlop={{ bottom: 6, left: 6, right: 6 }}
        style={({ pressed }) => [styles.button, pressed && styles.pressed]}
      >
        <Animated.View style={zoomOutStyle}>
          <Feather name="minus" size={20} color={Colors.light.darkBackground} />
        </Animated.View>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    right: 12,
    bottom: 16,
    width: BUTTON_SIZE,
    borderRadius: 8,
    backgroundColor: Colors.light.background,
    overflow: 'hidden',
    zIndex: 40,
    boxShadow: '0px 1px 4px rgba(0, 0, 0, 0.2)',
  },
  button: {
    width: BUTTON_SIZE,
    height: BUTTON_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    backgroundColor: Colors.light.backgroundGrey,
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    marginHorizontal: 6,
    backgroundColor: Colors.light.backgroundGrey,
  },
});
