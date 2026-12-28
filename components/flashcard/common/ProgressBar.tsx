// ProgressBar.tsx
import React, { useEffect } from 'react';
import { StyleSheet, Animated } from 'react-native';
import Reanimated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { View } from '@/components/Themed';
import { Word } from '@/constants/Types';
import Colors from '@/constants/Colors';
import type { AnswerResult } from './AnswerFeedback';
import { progressKey } from '../hooks/useFlashcardAnimations';

export const STAGE_BAR = { width: 55, height: 15, gap: 8 };

type ProgressBarProps = {
  word: Word;
  widthInterpolated: Animated.AnimatedInterpolation<string | number>;
  result?: AnswerResult; // A correct answer flashes and pulses the current stage
};

export default function ProgressBar({ word, widthInterpolated, result = null }: ProgressBarProps) {
  return (
    <View style={styles.container}>
      {[0, 1, 2].map((stageIndex) =>
        word.stage === stageIndex ? (
          // A new card gets a new bar, so the last card's flash and swell can't show on it
          <CurrentStageBar
            key={`current|${progressKey(word)}`}
            widthInterpolated={widthInterpolated}
            result={result}
          />
        ) : (
          <Reanimated.View key={stageIndex} style={styles.stageBar}>
            {word.stage > stageIndex && <Gradient />}
          </Reanimated.View>
        )
      )}
    </View>
  );
}

function CurrentStageBar({
  widthInterpolated,
  result,
}: Pick<ProgressBarProps, 'widthInterpolated' | 'result'>) {
  const pulse = useSharedValue(0);
  const flash = useSharedValue(0);

  useEffect(() => {
    if (result !== 'correct') return;

    // Swells while the bar fills (300ms), then settles as the green fades
    pulse.value = withSequence(
      withTiming(1, { duration: 250, easing: Easing.out(Easing.quad) }),
      withSpring(0, { mass: 1, damping: 18, stiffness: 320 })
    );
    flash.value = withSequence(
      withTiming(1, { duration: 100 }),
      withDelay(450, withTiming(0, { duration: 400 }))
    );
  }, [result, pulse, flash]);

  const pulseStyle = useAnimatedStyle(() => ({
    transform: [{ scaleX: 1 + 0.12 * pulse.value }, { scaleY: 1 + 0.6 * pulse.value }],
  }));
  const flashStyle = useAnimatedStyle(() => ({ opacity: flash.value }));

  return (
    <Reanimated.View style={[styles.stageBar, pulseStyle]}>
      <Animated.View style={[styles.currentFill, { width: widthInterpolated }]}>
        <Gradient />
        <Reanimated.View style={[StyleSheet.absoluteFill, styles.flash, flashStyle]} />
      </Animated.View>
    </Reanimated.View>
  );
}

function Gradient() {
  return (
    <LinearGradient
      colors={[Colors.light.upperButtonGradient, Colors.light.lowerButtonGradient]}
      style={StyleSheet.absoluteFill}
    />
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    gap: STAGE_BAR.gap,
  },
  stageBar: {
    height: STAGE_BAR.height,
    width: STAGE_BAR.width,
    backgroundColor: Colors.light.backgroundGrey,
    borderRadius: 10,
    overflow: 'hidden',
  },
  currentFill: {
    position: 'absolute',
    top: 0,
    left: 0,
    bottom: 0,
    borderRadius: 10,
    overflow: 'hidden',
  },
  flash: {
    backgroundColor: Colors.light.correct,
  },
});
