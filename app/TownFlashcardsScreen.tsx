import React, { useMemo } from 'react';
import { View, StyleSheet } from 'react-native';
import { Stack, useLocalSearchParams, router } from 'expo-router';
import Flashcard from '@/components/flashcard/Flashcard';
import { Word } from '@/constants/Types';
import ExitButton from '@/components/flashcard/common/ExitButton';
import { useWords } from '@/contexts/WordContext';
import { useFlashcardSession } from '@/hooks/useFlashcardSession';

import TownProgress from '@/components/flashcard/townFlashcard/TownProgress';

export default function TownFlashcardsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { words } = useWords();

  const groupKey = id || '1';
  const groupWords = words.filter(w => String(w.group) === groupKey);

  const { word, answer } = useFlashcardSession(groupWords);

  // Only reshuffle for a new card, so the options don't move while one is being answered
  const fillerAnswers = useMemo(() => (word ? getFillerAnswers(groupWords, word) : []), [word]);

  if (!word) {
    return (
      <View style={styles.container}>
        <Stack.Screen options={{ headerShown: false }} />
        <ExitButton onPress={() => router.back()} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ headerShown: false }} />
      <ExitButton onPress={() => router.back()} />

      <TownProgress
        wordsSeen={groupWords.filter(w => w.stage >= 1).length}
        wordsPracticed={groupWords.filter(w => w.stage >= 2).length}
        wordsMastered={groupWords.filter(w => w.stage >= 3).length}
        totalWords={groupWords.length}
        groupKey={groupKey}
        showLabel={false}
        showRings={false}
        style={{ position: 'absolute', top: 25, right: 25, zIndex: 10, }}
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
