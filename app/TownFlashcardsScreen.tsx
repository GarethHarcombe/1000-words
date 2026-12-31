import React, { useMemo } from 'react';
import { View, StyleSheet } from 'react-native';
import { Stack, useLocalSearchParams, router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Flashcard from '@/components/flashcard/Flashcard';
import { Word } from '@/constants/Types';
import ExitButton, { EXIT_BUTTON_SIZE } from '@/components/flashcard/common/ExitButton';
import { useWords } from '@/contexts/WordContext';
import { LANGUAGE_NAMES, useUserContext } from '@/contexts/UserContext';
import { useFlashcardSession } from '@/hooks/useFlashcardSession';

import TownProgress from '@/components/flashcard/townFlashcard/TownProgress';

const PROGRESS_SIZE = 69; // TownProgress's default

export default function TownFlashcardsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { words } = useWords();
  const { language } = useUserContext();
  const insets = useSafeAreaInsets();

  // The progress circle and back arrow sit level, just below the status bar, which they
  // would otherwise overlap on iOS
  const progressTop = Math.max(insets.top + 8, 25);
  const backButton = (
    <ExitButton
      onPress={() => router.back()}
      top={progressTop + (PROGRESS_SIZE - EXIT_BUTTON_SIZE) / 2}
    />
  );

  const groupKey = id || '1';
  const groupWords = words.filter(w => String(w.group) === groupKey);

  const { word, answer } = useFlashcardSession(groupWords);

  // Only reshuffle for a new card, so the options don't move while one is being answered
  const fillerAnswers = useMemo(() => (word ? getFillerAnswers(groupWords, word) : []), [word]);

  if (!word) {
    return (
      <View style={styles.container}>
        <Stack.Screen options={{ headerShown: false, title: `Learn ${LANGUAGE_NAMES[language]}` }} />
        {backButton}
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ headerShown: false, title: `Learn ${LANGUAGE_NAMES[language]}` }} />
      {backButton}

      <TownProgress
        wordsSeen={groupWords.filter(w => w.stage >= 1).length}
        wordsPracticed={groupWords.filter(w => w.stage >= 2).length}
        wordsMastered={groupWords.filter(w => w.stage >= 3).length}
        totalWords={groupWords.length}
        groupKey={groupKey}
        showLabel={false}
        showRings={false}
        size={PROGRESS_SIZE}
        style={{ position: 'absolute', top: progressTop, right: 25, zIndex: 10 }}
      />

      <Flashcard
        word={word}
        fillerAnswers={fillerAnswers}
        onCorrectAnswer={() => answer(true)}
        onFalseAnswer={() => answer(false)}
      />
    </View>
  );
}

function shuffle<T>(array: T[]): T[] {
  return [...array].sort(() => 0.5 - Math.random());
}

function getFillerAnswers(words: Word[], selectedWord: Word): string[] {
  // Options must differ from the answer and from each other
  const candidates = new Set(words.map(w => w.native));
  candidates.delete(selectedWord.native);
  return shuffle([...candidates]).slice(0, 3);
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
});
