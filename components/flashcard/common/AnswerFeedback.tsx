import React, { useEffect } from 'react';
import { StyleSheet, type StyleProp, type ViewStyle } from 'react-native';
import * as Haptics from 'expo-haptics';
import { useSettings } from '@/contexts/SettingsContext';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

export type AnswerResult = 'correct' | 'incorrect' | null;

type FeedbackMotionProps = {
  result: AnswerResult;
  style?: StyleProp<ViewStyle>;
  children: React.ReactNode;
};

/** Pops its children when the answer is correct, and shakes them when it is incorrect. */
export function FeedbackMotion({ result, style, children }: FeedbackMotionProps) {
  const scale = useSharedValue(1);
  const shake = useSharedValue(0);

  useEffect(() => {
    if (result === 'correct') {
      scale.value = withSequence(
        withTiming(1.08, { duration: 110, easing: Easing.out(Easing.quad) }),
        withSpring(1, { mass: 1, damping: 18, stiffness: 320 })
      );
    } else if (result === 'incorrect') {
      shake.value = withSequence(
        withTiming(-9, { duration: 50 }),
        withTiming(9, { duration: 80 }),
        withTiming(-6, { duration: 80 }),
        withTiming(6, { duration: 80 }),
        withTiming(0, { duration: 60 })
      );
    } else {
      scale.value = 1;
      shake.value = 0;
    }
  }, [result, scale, shake]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: shake.value }, { scale: scale.value }],
  }));

  return <Animated.View style={[style, animatedStyle]}>{children}</Animated.View>;
}

type MarkProps = { color: string; style?: StyleProp<ViewStyle> };

/** A tick that springs in when mounted. */
export function AnimatedTick(props: MarkProps) {
  return <AnimatedMark {...props} mark="✓" />;
}

/** A cross that springs in when mounted. */
export function AnimatedCross(props: MarkProps) {
  return <AnimatedMark {...props} mark="✕" />;
}

function AnimatedMark({ color, style, mark }: MarkProps & { mark: string }) {
  const scale = useSharedValue(0);

  useEffect(() => {
    scale.value = withDelay(60, withSpring(1, { mass: 1, damping: 16, stiffness: 300 }));
  }, [scale]);

  const animatedStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  return (
    <Animated.View style={[style, animatedStyle]}>
      <Animated.Text style={[styles.mark, { color }]}>{mark}</Animated.Text>
    </Animated.View>
  );
}

/** Taps the haptics when an answer is marked right or wrong. */
export function useAnswerHaptics(result: AnswerResult) {
  const { haptics } = useSettings().settings;

  useEffect(() => {
    if (!result || !haptics) return;

    // Haptics are optional: unsupported devices and older dev builds reject here
    Haptics.notificationAsync(
      result === 'correct'
        ? Haptics.NotificationFeedbackType.Success
        : Haptics.NotificationFeedbackType.Error
    ).catch(() => {});
  }, [result, haptics]);
}

const styles = StyleSheet.create({
  mark: {
    fontSize: 24,
    fontWeight: '700',
  },
});
