import React, { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import BottomSheet from '@/components/BottomSheet';
import Colors from '@/constants/Colors';
import { LANGUAGE_NAMES, useUserContext } from '@/contexts/UserContext';
import { STREAK_TO_ADVANCE } from '@/utils/wordScheduler';
import { computeFraction } from '../hooks/useFlashcardAnimations';

type InfoBottomSheetProps = {
  isOpen: boolean;
  setIsOpen: (value: React.SetStateAction<boolean>) => void;
  currentStage: number;
  streak: number;
};

const stagesFor = (languageName: string) => [
  { label: 'See', description: `Meet the ${languageName} word and its meaning. Say it out loud, then tap Next.` },
  { label: 'Practice', description: `Pick the English meaning. Get ${STREAK_TO_ADVANCE} right in a row to move on.` },
  { label: 'Master', description: `Type the English meaning. Get ${STREAK_TO_ADVANCE} right in a row to master the word.` },
];

const MASTERED = 'You know this word. It will still come back now and then for revision.';

/**
 * Explains the flashcard progress bar, using a larger copy of it with each stage named.
 * Opens on the stage the word is at; tapping another stage explains that one.
 */
export default function InfoBottomSheet({
  isOpen,
  setIsOpen,
  currentStage,
  streak,
}: InfoBottomSheetProps) {
  const { language } = useUserContext();
  const stages = stagesFor(LANGUAGE_NAMES[language]);
  const [shownStage, setShownStage] = useState(currentStage);

  useEffect(() => {
    if (isOpen) setShownStage(currentStage);
  }, [isOpen, currentStage]);

  const fillFor = (stage: number) => {
    if (stage < currentStage) return 1;
    if (stage === currentStage) return computeFraction(streak);
    return 0;
  };

  return (
    <BottomSheet bottomSheetHeight={300} isBottomSheetUp={isOpen} setIsTownPopup={setIsOpen}>
      <View style={styles.content}>
        <Text style={styles.title} accessibilityRole="header" numberOfLines={1} adjustsFontSizeToFit>
          How Flashcards Work
        </Text>

        <View style={styles.stages}>
          {stages.map(({ label }, stage) => {
            const isShown = stage === shownStage;
            return (
              <Pressable
                key={label}
                style={({ pressed }) => [styles.stage, pressed && styles.stagePressed]}
                hitSlop={8}
                onPress={() => setShownStage(stage)}
                accessibilityRole="button"
                accessibilityLabel={`${label} stage`}
                accessibilityHint="Explains this stage"
                accessibilityState={{ selected: isShown }}
              >
                <View style={styles.bar}>
                  <LinearGradient
                    colors={[Colors.light.upperButtonGradient, Colors.light.lowerButtonGradient]}
                    style={[styles.fill, { width: `${fillFor(stage) * 100}%` }]}
                  />
                </View>
                <Text style={[styles.label, isShown && styles.labelShown]}>{label}</Text>
                <View style={[styles.marker, isShown && styles.markerShown]} />
              </Pressable>
            );
          })}
        </View>

        <Text style={styles.description}>
          {stages[shownStage]?.description ?? MASTERED}
        </Text>
      </View>
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingTop: 16,
    paddingHorizontal: 8,
  },
  title: {
    fontFamily: 'RobotoBold',
    fontSize: 28,
    textAlign: 'center',
    textTransform: 'uppercase',
    color: Colors.light.midButtonGradient,
    marginBottom: 28,
  },
  stages: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 12,
  },
  stage: {
    flex: 1,
    maxWidth: 110,
    alignItems: 'center',
  },
  stagePressed: {
    opacity: 0.6,
  },
  bar: {
    width: '100%',
    height: 20,
    borderRadius: 10,
    overflow: 'hidden',
    backgroundColor: Colors.light.backgroundGrey,
  },
  fill: {
    height: '100%',
    borderRadius: 10,
  },
  label: {
    fontFamily: 'Karla',
    fontSize: 16,
    marginTop: 10,
    textTransform: 'uppercase',
    letterSpacing: 1,
    color: Colors.light.subtitle,
  },
  labelShown: {
    fontFamily: 'RobotoBold',
    color: Colors.light.darkBackground,
  },
  // Underlines the stage being explained, like a selected tab
  marker: {
    width: 24,
    height: 3,
    borderRadius: 2,
    marginTop: 6,
  },
  markerShown: {
    backgroundColor: Colors.light.midButtonGradient,
  },
  description: {
    fontFamily: 'Karla',
    fontSize: 18,
    lineHeight: 26,
    textAlign: 'center',
    color: Colors.light.darkBackground,
    marginTop: 24,
    minHeight: 52, // Two lines, so the sheet doesn't jump between stages
  },
});
