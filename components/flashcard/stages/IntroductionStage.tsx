import React from 'react';
import { StyleSheet } from 'react-native';
import { Text, View } from '@/components/Themed';
import { Word } from '@/constants/Types';
import { SUBMIT_BUTTON_SIZE } from '../common/SubmitNextButton';

type IntroductionStageProps = {
  word: Word;
};

export default function IntroductionStage({ word }: IntroductionStageProps) {
  
  return (
    <View style={styles.cardContainer}>
      <Text style={styles.cardText}>{word.native}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  cardContainer: {
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    // As tall as the recall stage's row, whose button sets its height, so the translation
    // lines up with where the text box will be
    minHeight: SUBMIT_BUTTON_SIZE,
  },
  cardText: {
    fontSize: 27,
    fontWeight: '400',
  },
});