import { useMemo, useState } from 'react';
import { Animated } from 'react-native';
import { Word } from '@/constants/Types';

export const computeFraction = (streak: number) => 0.1 + 0.9 * (streak / 3);

/** Changes whenever the progress bar should start afresh: a new word, or new progress. */
export const progressKey = (word?: Word) =>
  `${word?.index}|${word?.foreign}|${word?.stage}|${word?.streak ?? 0}`;

export function useFlashcardAnimations(word?: Word) {
  const key = progressKey(word);

  // Each card gets its own value. Resetting a shared one would redraw the bar still on screen
  // before the new word is drawn, and an effect would only reset it after.
  const [card, setCard] = useState(() => ({
    key,
    progress: new Animated.Value(computeFraction(word?.streak ?? 0)),
  }));
  if (card.key !== key) {
    card.progress.stopAnimation();
    setCard({ key, progress: new Animated.Value(computeFraction(word?.streak ?? 0)) });
  }
  const { progress } = card;

  const widthInterpolated = useMemo(
    () => progress.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] }),
    [progress]
  );

  const animateProgressTo = (targetFraction: number) => {
    progress.stopAnimation();
    Animated.timing(progress, {
      toValue: targetFraction,
      duration: 300,
      useNativeDriver: false,
    }).start();
  };

  return {
    progress,
    widthInterpolated,
    animateProgressTo,
    computeFraction,
  };
}
