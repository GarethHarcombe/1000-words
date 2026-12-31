import React, { useEffect, useRef, useState } from 'react';
import { StyleSheet, TouchableOpacity, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  Easing,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import Colors from '@/constants/Colors';
import { ProfileText } from './ProfileText';

type Option<K extends string> = { key: K; label: string };

type Props<K extends string> = {
  options: [Option<K>, Option<K>];
  selected: K;
  onSelect: (key: K) => void;
};

const PADDING = 4;
const SLIDE = { duration: 220, easing: Easing.out(Easing.cubic) };

/** Two options with a thumb that slides to the chosen one, by tapping or by dragging. */
export function SlidingToggle<K extends string>({ options, selected, onSelect }: Props<K>) {
  const [width, setWidth] = useState(0);
  const thumbWidth = Math.max(0, width - PADDING * 2) / 2;
  const selectedIndex = options[0].key === selected ? 0 : 1;

  // 0 is the first option and 1 is the second
  const position = useSharedValue(selectedIndex);
  const dragStart = useSharedValue(0);

  useEffect(() => {
    position.value = withTiming(selectedIndex, SLIDE);
  }, [selectedIndex, position]);

  // On web, letting go after a drag also presses the option the drag started on
  const lastDragEnd = useRef(0);
  const press = (key: K) => {
    if (Date.now() - lastDragEnd.current > 100) onSelect(key);
  };
  const finishDrag = (index: number) => {
    lastDragEnd.current = Date.now();
    onSelect(options[index].key);
  };

  const drag = Gesture.Pan()
    .activeOffsetX([-8, 8])
    .failOffsetY([-12, 12]) // leaves vertical drags to the list
    .onStart(() => {
      dragStart.value = position.value;
    })
    .onUpdate((e) => {
      if (thumbWidth === 0) return;
      position.value = Math.min(1, Math.max(0, dragStart.value + e.translationX / thumbWidth));
    })
    .onEnd(() => {
      const nearest = position.value < 0.5 ? 0 : 1;
      position.value = withTiming(nearest, SLIDE);
      runOnJS(finishDrag)(nearest);
    });

  const thumbStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: position.value * thumbWidth }],
  }));

  return (
    <GestureDetector gesture={drag}>
      <View
        style={styles.track}
        accessibilityRole="radiogroup"
        onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
      >
        <Animated.View style={[styles.thumb, { width: thumbWidth }, thumbStyle]}>
          <LinearGradient
            colors={[Colors.light.upperButtonGradient, Colors.light.lowerButtonGradient]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={StyleSheet.absoluteFill}
          />
        </Animated.View>
        {options.map(({ key, label }) => (
          <TouchableOpacity
            key={key}
            onPress={() => press(key)}
            activeOpacity={0.8}
            style={styles.option}
            accessibilityRole="radio"
            aria-checked={key === selected}
          >
            <ProfileText style={[styles.label, key === selected && styles.selectedLabel]}>
              {label}
            </ProfileText>
          </TouchableOpacity>
        ))}
      </View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  track: {
    flexDirection: 'row',
    height: 52,
    padding: PADDING,
    borderRadius: 26,
    backgroundColor: Colors.light.backgroundGrey,
  },
  thumb: {
    position: 'absolute',
    left: PADDING,
    top: PADDING,
    bottom: PADDING,
    borderRadius: 22,
    overflow: 'hidden',
  },
  option: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  label: { fontSize: 20 },
  selectedLabel: { color: Colors.light.text },
});
