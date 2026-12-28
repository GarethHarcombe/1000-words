// index.tsx
import React, { useMemo } from 'react';
import { ActivityIndicator, StyleSheet } from 'react-native';
import { View } from '@/components/Themed';

import Flashcard from '@/components/flashcard/Flashcard';
import { Word } from '../../constants/Types';
import { useWords } from '@/contexts/WordContext';
import { useFlashcardSession } from '@/hooks/useFlashcardSession';

// Learn a few words at a time, as this tab draws on every town
const MAX_IN_PROGRESS = 3;

// https://geiriadur.uwtsd.ac.uk/

export default function CardsScreen() {
  const { words } = useWords();
  const { word, answer } = useFlashcardSession(words, { maxInProgress: MAX_IN_PROGRESS });

  // Only reshuffle for a new card, so the options don't move while one is being answered
  const fillerAnswers = useMemo(() => (word ? getFillerAnswers(words, word) : []), [word]);

  if (!word) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Flashcard
        word={word}
        fillerAnswers={fillerAnswers}
        onCorrectAnswer={() => answer(true)}
        onFalseAnswer={() => answer(false)}
      />
    </View>
  );
}

function shuffle(array: string[]) {
  return [...array].sort(() => 0.5 - Math.random());
}

function getFillerAnswers(words: Word[], selectedWord: Word){
  const selectedWords: string[] = shuffle(words.filter(w => w.stage > 0 && w.index !== selectedWord.index)
                                          .map(word => word.native));
  // Options must differ from the answer and from each other
  const candidates = new Set([...selectedWords, "hello", "thank you", "goodbye", "please"]);
  candidates.delete(selectedWord.native);
  return [...candidates].slice(0, 3);
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
  },
});
