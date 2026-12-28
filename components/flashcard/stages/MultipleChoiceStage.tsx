import React from 'react';
import { ScrollView, StyleSheet } from 'react-native';
import { Text, TouchableOpacity } from '@/components/Themed';
import { Word } from '@/constants/Types';
import Colors from '@/constants/Colors';
import { AnimatedTick, FeedbackMotion, type AnswerResult } from '../common/AnswerFeedback';

const OPTION_HEIGHT = { min: 44, max: 56 };
const OPTION_GAP = { min: 10, max: 20 };
const VERTICAL_PADDING = 8; // Room for the option shadows and the pop animation

type MultipleChoiceStageProps = {
  word: Word;
  options: string[];
  availableHeight: number;
  selectedOption: string | null;
  setSelectedOption: (option: string) => void;
  showFeedback: boolean;
  setIsCorrect: (isCorrect: boolean) => void;
  handleConfirmAnswer: (option?: string) => void;
};

export default function MultipleChoiceStage({
  word,
  options,
  availableHeight,
  selectedOption,
  setSelectedOption,
  showFeedback,
  setIsCorrect,
  handleConfirmAnswer,
}: MultipleChoiceStageProps) {
  const { height, gap } = fitOptions(availableHeight, options.length);

  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={[styles.optionsContainer, { gap }]}
      alwaysBounceVertical={false}
    >
      {options.map((option) => {
        const isAnswer = option === word.native;
        const isSelected = selectedOption === option;
        const result: AnswerResult =
          showFeedback && isSelected ? (isAnswer ? 'correct' : 'incorrect') : null;

        return (
          <FeedbackMotion key={option} result={result} style={styles.optionWrapper}>
            <TouchableOpacity
              style={[
                styles.optionCard,
                { height, borderRadius: height / 2 },
                result === 'correct' && styles.correctOption,
                result === 'incorrect' && styles.incorrectOption,
                // Point out the right answer without making it look like the user picked it
                showFeedback && isAnswer && !isSelected && styles.missedOption,
              ]}
              onPress={() => {
                setIsCorrect(isAnswer);
                setSelectedOption(option);
                handleConfirmAnswer(option);
              }}
              disabled={showFeedback}
            >
              <Text style={[styles.cardText, result === 'correct' && styles.correctText]}>
                {option}
              </Text>
              {result === 'correct' && <AnimatedTick color="#fff" style={styles.checkMark} />}
            </TouchableOpacity>
          </FeedbackMotion>
        );
      })}
    </ScrollView>
  );
}

/** Shrinks the gaps, then the options, so that they fit; past the minimum the list scrolls. */
function fitOptions(availableHeight: number, count: number) {
  const space = availableHeight - 2 * VERTICAL_PADDING;
  const gaps = Math.max(count - 1, 1);
  const gap = clamp((space - count * OPTION_HEIGHT.max) / gaps, OPTION_GAP);
  const height = clamp((space - gaps * gap) / Math.max(count, 1), OPTION_HEIGHT);
  return { height, gap };
}

function clamp(value: number, { min, max }: { min: number; max: number }) {
  return Math.min(max, Math.max(min, value));
}

const styles = StyleSheet.create({
  scroll: {
    width: '100%',
  },
  optionsContainer: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: VERTICAL_PADDING,
  },
  optionWrapper: {
    width: '80%',
    maxWidth: 350,
  },
  optionCard: {
    width: '100%',
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
    position: 'relative',

    // iOS shadow
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 4,

    // Android shadow
    elevation: 4,
  },
  cardText: {
    fontSize: 27,
    fontWeight: '400',
  },
  correctText: {
    color: '#fff',
    fontWeight: '700',
  },
  correctOption: {
    backgroundColor: Colors.light.correct, // Green
  },
  incorrectOption: {
    borderWidth: 4,
    borderColor: Colors.light.incorrect,
  },
  missedOption: {
    borderWidth: 4,
    borderColor: Colors.light.correct,
  },
  checkMark: {
    position: 'absolute',
    right: 20,
  },
});
