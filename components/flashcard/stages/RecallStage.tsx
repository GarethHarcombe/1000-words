import React, { useRef, useEffect } from 'react';
import { StyleSheet, TextInput, type TextInputInstance } from 'react-native';
import { Text, View } from '@/components/Themed';
import { Word } from '@/constants/Types';
import Colors from '@/constants/Colors';
import SubmitNextButton from '../common/SubmitNextButton';
import { AnimatedCross, AnimatedTick, FeedbackMotion, type AnswerResult } from '../common/AnswerFeedback';

type RecallStageProps = {
  word: Word;
  input: string;
  setInput: (input: string) => void;
  showFeedback: boolean;
  isCorrect: boolean;
  handleNextAfterFeedback: () => void;
  handleConfirmAnswer: (option?: string) => void;
};

export default function RecallStage({
  word,
  input,
  setInput,
  showFeedback,
  isCorrect,
  handleConfirmAnswer,
  handleNextAfterFeedback
}: RecallStageProps) {
  const inputRef = useRef<TextInputInstance>(null);
  
  // Focus the input when component mounts
  useEffect(() => {
    if (inputRef.current) {
      setTimeout(() => {
        inputRef.current?.focus();
      }, 100);
    }
  }, []);
  
  const result: AnswerResult = showFeedback ? (isCorrect ? 'correct' : 'incorrect') : null;

  return (
    <View style={styles.optionsContainer}>
      <View style={styles.inputContainer}>
        <FeedbackMotion result={result} style={styles.inputWrapper}>
          <TextInput
            ref={inputRef}
            style={[
              styles.input,
              result === 'correct' && styles.correctInput,
              result === 'incorrect' && styles.incorrectInput,
            ]}
            value={input}
            // Stays editable while the answer is shown, as iOS would close the keyboard, but
            // ignores typing so the answer can't change
            onChangeText={showFeedback ? undefined : setInput}
            caretHidden={showFeedback}
            placeholder="Enter English word"
            placeholderTextColor="#888"
            // Return (or Enter on a computer) checks the answer, then moves to the next word.
            // The keyboard stays up between words.
            returnKeyType={showFeedback ? 'next' : 'done'}
            submitBehavior="submit"
            blurOnSubmit={false} // react-native-web only reads this
            onSubmitEditing={() => (showFeedback ? handleNextAfterFeedback() : handleConfirmAnswer())}
          />
          {result === 'correct' && (
            <AnimatedTick color={Colors.light.correctText} style={styles.checkMark} />
          )}
          {result === 'incorrect' && (
            <AnimatedCross color={Colors.light.incorrect} style={styles.checkMark} />
          )}
        </FeedbackMotion>
        <SubmitNextButton 
          showFeedback={showFeedback}
          isCorrect={isCorrect}
          handleNextAfterFeedback={handleNextAfterFeedback}
          handleConfirmAnswer={handleConfirmAnswer} 
        />
      </View>
      {showFeedback && !isCorrect && (
        <View style={styles.correctAnswerContainer}>
          <Text style={styles.correctAnswerText}>
            <Text style={styles.correctAnswer}>{word.native}</Text>
          </Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  optionsContainer: {
    gap: 20,
    width: '100%',
    alignItems: 'center',
  },
  inputContainer: {
    width: '80%',
    position: 'relative',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  inputWrapper: {
    flex: 1,
    maxWidth: 400,
    marginRight: 10,
    justifyContent: 'center',
  },
  input: {
    width: '100%',
    borderBottomWidth: 1,
    fontSize: 26,
    padding: 8,
    textAlign: 'left',
  },
  correctInput: {
    color: Colors.light.correctText,
    borderBottomColor: Colors.light.correct,
    borderBottomWidth: 3,
    paddingBottom: 6, // Offsets the thicker border so the text stays put
    paddingRight: 36, // Room for the tick
  },
  incorrectInput: {
    borderBottomColor: Colors.light.incorrect,
    borderBottomWidth: 3,
    paddingBottom: 6,
    paddingRight: 36, // Room for the cross
  },
  checkMark: {
    position: 'absolute',
    right: 6,
  },
  correctAnswerContainer: {
    marginTop: 15,
    padding: 10,
    borderRadius: 8,
    backgroundColor: '#f8f8f8', // Light background
    borderWidth: 1,
    borderColor: Colors.light.incorrect,
  },
  correctAnswerText: {
    fontSize: 16,
    color: '#333',
  },
  correctAnswer: {
    fontWeight: 'bold',
    color: Colors.light.incorrect,
  },
});