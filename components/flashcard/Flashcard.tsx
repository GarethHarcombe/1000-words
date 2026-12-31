// Flashcard.tsx
import React, { useState, useEffect, useRef } from 'react';
import {
  Keyboard, Platform, StyleSheet, TouchableWithoutFeedback, useWindowDimensions, type ViewInstance,
} from 'react-native';
import { Heading } from '@/components/StyledText';
import { View, Text } from '@/components/Themed';
import { Ionicons } from '@expo/vector-icons';
import { TouchableOpacity as RNTouchableOpacity } from 'react-native';
import Colors from '@/constants/Colors';
import { Word } from '@/constants/Types';
import { MASTERED_STAGE, STREAK_TO_ADVANCE } from '@/utils/wordScheduler';

// Import custom components
import ProgressBar, { STAGE_BAR } from './common/ProgressBar';
import StageControls from './common/StageControls';
import { SUBMIT_BUTTON_SIZE } from './common/SubmitNextButton';
import { useAnswerHaptics, type AnswerResult } from './common/AnswerFeedback';
import Confetti, { type Celebration } from './common/Confetti';
import { usePlayWord } from './common/SoundManager';
import { useSettings } from '@/contexts/SettingsContext';
import { LANGUAGE_NAMES, useUserContext } from '@/contexts/UserContext';

import InfoButton from './common/InfoButton';
import InfoBottomSheet from './info/InfoBottomSheet';

// Import stage components
import IntroductionStage from './stages/IntroductionStage';
import MultipleChoiceStage from './stages/MultipleChoiceStage';
import RecallStage from './stages/RecallStage';

// Import custom hooks
import { useFlashcardState } from './hooks/useFlashcardState';
import { useFlashcardAnimations } from './hooks/useFlashcardAnimations';
import { useKeyboardTop } from './hooks/useKeyboardTop';

// Gap kept between the multiple choice options and the word above / button below
const OPTIONS_MARGIN = 8;
// Gap kept between the word and the translation or text box below it
const TEXT_MARGIN = 16;
// How far down the space between the word and the keyboard the text box's middle sits
const TEXT_POSITION = 0.4;
// Kept clear below the text box row for the correction shown after a wrong answer
const CORRECTION_SPACE = 88;

type FlashcardProps = {
  word: Word;
  fillerAnswers: string[];
  onCorrectAnswer: () => void;
  onFalseAnswer: () => void;
};

export default function Flashcard({ word, fillerAnswers, onCorrectAnswer, onFalseAnswer }: FlashcardProps) {
  const [isInfoSheetOpen, setIsInfoSheetOpen] = useState(false);
  const window = useWindowDimensions();
  const screenRef = useRef<ViewInstance>(null);
  const [screenHeight, setScreenHeight] = useState(window.height);
  const [screenTop, setScreenTop] = useState(0); // In the window, to compare with the keyboard
  const keyboardTop = useKeyboardTop();
  const [wordBottom, setWordBottom] = useState(window.height * 0.27 + 80);
  const { 
    widthInterpolated, 
    animateProgressTo, 
    computeFraction,
  } = useFlashcardAnimations(word);
  
  const {
    input, setInput,
    selectedOption, setSelectedOption,
    showFeedback,
    isCorrect, setIsCorrect,
    shuffledOptions,
    handleConfirmAnswer,
    handleNextAfterFeedback,
  } = useFlashcardState(word, fillerAnswers, computeFraction, animateProgressTo, onCorrectAnswer, onFalseAnswer);

  
  const { playAudioWord } = usePlayWord(word.foreign);
  const { autoplay } = useSettings().settings;
  const { language } = useUserContext();

  useEffect(() => {
    // Auto-play when the word changes
    if (autoplay) playAudioWord();
  }, [autoplay, playAudioWord, word.foreign]);


  // Stage 0 has no right or wrong answer, so it gets no feedback
  const result: AnswerResult =
    showFeedback && word.stage > 0 ? (isCorrect ? 'correct' : 'incorrect') : null;
  useAnswerHaptics(result);

  // The third correct answer in a row completes a stage; completing recall masters the word
  const completesStage = 
    result === 'correct' && word.stage < MASTERED_STAGE && word.streak + 1 === STREAK_TO_ADVANCE;
  const celebration: Celebration =
    completesStage ? (word.stage === 2 ? 'mastered' : 'stageUp') : null;

  // Short screens can't spare the full margin, but the button must still clear the lifted tab icon
  const buttonBottom = screenHeight < 650 ? 48 : 90;

  // Space for the options between the word and the next button. The button's space is always
  // reserved so that nothing moves when it appears.
  const optionsTop = wordBottom + OPTIONS_MARGIN;
  const optionsBottom = buttonBottom + SUBMIT_BUTTON_SIZE + OPTIONS_MARGIN;

  // The recall text box sits in the space between the word and the keyboard. The intro card's
  // translation goes in the same place, so it lines up with the text box on later cards.
  // Without an on-screen keyboard (web) the space runs down to the next button instead.
  const spaceTop = wordBottom + TEXT_MARGIN;
  const spaceBottom =
    keyboardTop === null
      ? screenHeight - optionsBottom
      : Math.min(keyboardTop - screenTop, screenHeight);
  const textRowTop = Math.max(
    spaceTop,
    Math.min(
      spaceTop + TEXT_POSITION * (spaceBottom - spaceTop) - SUBMIT_BUTTON_SIZE / 2,
      spaceBottom - SUBMIT_BUTTON_SIZE - CORRECTION_SPACE
    )
  );

  // Render the appropriate stage component based on word.stage
  const renderStageContent = () => {
    switch (word.stage) {
      case 0:
        return (
          <IntroductionStage 
            word={word}
          />
        );
      case 1:
        return (
          <MultipleChoiceStage
            word={word}
            options={shuffledOptions}
            availableHeight={screenHeight - optionsTop - optionsBottom}
            selectedOption={selectedOption}
            setSelectedOption={setSelectedOption}
            showFeedback={showFeedback}
            setIsCorrect={setIsCorrect}
            handleConfirmAnswer={handleConfirmAnswer}
          />
        );
      case 2:
      case 3: // Mastered words are revised by recall
        return (
          <RecallStage
            word={word}
            input={input}
            setInput={setInput}
            showFeedback={showFeedback}
            isCorrect={isCorrect}
            handleConfirmAnswer={handleConfirmAnswer}
            handleNextAfterFeedback={handleNextAfterFeedback}
          />
        );
      default:
        return null;
    }
  };
  
  return (
    <DismissKeyboardOnTap>
      <View
        ref={screenRef}
        style={styles.screen}
        onLayout={(e) => {
          setScreenHeight(e.nativeEvent.layout.height);
          screenRef.current?.measureInWindow((_x, y) => setScreenTop(y));
        }}
      >
        <InfoButton
          onPress={() => {
            // So the keyboard doesn't cover the sheet's text
            Keyboard.dismiss();
            setIsInfoSheetOpen(true);
          }}
        />
      
        <View style={styles.stageProgressContainer}>
          <ProgressBar 
            word={word}
            widthInterpolated={widthInterpolated}
            result={result}
          />
        </View>
      
      
        <View
          style={styles.foreignContainer}
          onLayout={(e) => setWordBottom(e.nativeEvent.layout.y + e.nativeEvent.layout.height)}
        >
          <Heading style={styles.foreignWord}>{word.foreign}</Heading>
          <RNTouchableOpacity
            onPress={playAudioWord}
            style={styles.iconButton}
            accessibilityLabel={`Play ${LANGUAGE_NAMES[language]} word`}
          >
            <Ionicons name="volume-high-outline" size={40} color={Colors.light.text} />
          </RNTouchableOpacity>
        </View>


        {/* {word.stage === 0 && (
          <Text style={styles.newWordText}>
            New Word! 🎉
          </Text>
        )} */}
      
        <View
          style={[
            styles.contentBelow,
            word.stage === 1
              ? { paddingTop: optionsTop, paddingBottom: optionsBottom }
              : { justifyContent: 'flex-start', paddingTop: textRowTop },
          ]}
        >
          {renderStageContent()}
        </View>

        <StageControls // submit button
          bottom={buttonBottom}
          word={word}
          showFeedback={showFeedback}
          isCorrect={isCorrect}
          handleNextAfterFeedback={handleNextAfterFeedback}
          handleConfirmAnswer={handleConfirmAnswer}
        />
      
        <Confetti
          celebration={celebration}
          origin={{
            // Centre of the current stage's progress bar
            x: window.width / 2 + (word.stage - 1) * (STAGE_BAR.width + STAGE_BAR.gap),
            y: screenHeight * 0.2 + STAGE_BAR.height / 2,
          }}
        />

        <InfoBottomSheet 
          isOpen={isInfoSheetOpen}
          setIsOpen={setIsInfoSheetOpen}
          currentStage={word.stage}
          streak={word.streak ?? 0}
        />
      </View>
    </DismissKeyboardOnTap>
  );
}

/** Tapping anywhere that isn't a button or the text box hides the keyboard. */
function DismissKeyboardOnTap({ children }: { children: React.ReactElement }) {
  // Not on web: there's no on-screen keyboard to hide, and a click on the text box would reach
  // this and blur it straight away
  if (Platform.OS === 'web') return children;

  return (
    <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
      {children}
    </TouchableWithoutFeedback>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  
  foreignContainer: {
    position: 'absolute',
    top: '27%',
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 12,
    zIndex: 10,
  },
  foreignWord: {
    fontSize: 26,
    fontWeight: '600',
    backgroundColor: 'transparent',
  },
  iconButton: {
    padding: 8,
  },
  newWordText: {
    textAlign: 'center',
    top: '40%',
    color: Colors.light.upperButtonGradient,
    fontWeight: 'bold',
    fontSize: 18,
    marginTop: 8,
    marginBottom: 4,
    zIndex: 10,
  },
  contentBelow: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
    paddingTop: 180, // Make room for the word
  },
  stageProgressContainer: {
    position: 'absolute',
    top: '20%', // Move down to avoid safe area
    left: '10%',
    right: '10%',
    flexDirection: 'row',
    alignSelf: 'center',
    justifyContent: 'center',
    gap: 8,
    zIndex: 20, 
  },
});