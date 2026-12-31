import React, { useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  interpolate,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

/** Where the card grows from and shrinks back into: the town's icon, in the map's coordinates. */
export type PopupOrigin = { x: number; y: number; size: number };

type TownPopupProps = {
  isOpen: boolean;
  onClose: () => void;
  origin: PopupOrigin;
  /** The map's size; the card is centred in it. */
  container: { w: number; h: number };
  children: React.ReactNode;
};

const MAX_CARD_WIDTH = 420;
const SIDE_MARGIN = 20;
const BACKDROP_OPACITY = 0.45;
const OPEN_SPRING = { damping: 20, stiffness: 200, mass: 0.9 };
const CLOSE_TIMING = { duration: 220, easing: Easing.in(Easing.cubic) };

/** A card that grows out of a town's icon into the centre of the map, and shrinks back into it. */
export default function TownPopup({ isOpen, onClose, origin, container, children }: TownPopupProps) {
  // Stays mounted after closing until the card has shrunk back into the town
  const [isShown, setIsShown] = useState(isOpen);
  if (isOpen && !isShown) setIsShown(true);

  // 0 is shrunk into the town, 1 is open in the centre
  const progress = useSharedValue(0);

  useEffect(() => {
    if (isOpen) {
      progress.value = withSpring(1, OPEN_SPRING);
    } else {
      progress.value = withTiming(0, CLOSE_TIMING, (finished) => {
        if (finished) runOnJS(setIsShown)(false);
      });
    }
  }, [isOpen, progress]);

  const cardWidth = Math.min(container.w - 2 * SIDE_MARGIN, MAX_CARD_WIDTH);
  const startScale = Math.max(0.05, origin.size / cardWidth);
  // From the centre of the map, where the card is laid out, to the town
  const fromX = origin.x - container.w / 2;
  const fromY = origin.y - container.h / 2;

  const backdropStyle = useAnimatedStyle(() => ({
    opacity: interpolate(progress.value, [0, 1], [0, BACKDROP_OPACITY], 'clamp'),
  }));

  const cardStyle = useAnimatedStyle(() => {
    const p = progress.value;
    return {
      // Shows quickly, so it doesn't appear as a solid white dot over the icon
      opacity: interpolate(p, [0, 0.2], [0, 1], 'clamp'),
      transform: [
        { translateX: fromX * (1 - p) },
        { translateY: fromY * (1 - p) },
        { scale: startScale + (1 - startScale) * p },
      ],
    };
  });

  if (!isShown) return null;

  return (
    // Lets taps through to the map while it shrinks away
    <View style={[StyleSheet.absoluteFill, { pointerEvents: isOpen ? 'auto' : 'none' }]}>
      <Animated.View style={[StyleSheet.absoluteFill, styles.backdrop, backdropStyle]}>
        <Pressable
          style={StyleSheet.absoluteFill}
          onPress={onClose}
          accessibilityRole="button"
          accessibilityLabel="Close"
        />
      </Animated.View>

      <View style={styles.centre}>
        <Animated.View
          style={[styles.card, { width: cardWidth, maxHeight: container.h * 0.8 }, cardStyle]}
        >
          {children}
        </Animated.View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    backgroundColor: '#000',
  },
  centre: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
    pointerEvents: 'box-none',
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 10,
  },
});
