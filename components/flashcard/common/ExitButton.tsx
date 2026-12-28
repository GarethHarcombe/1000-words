import React from 'react';
import { StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Colors from '@/constants/Colors';

const ICON_SIZE = 28;
const PADDING = 5;
export const EXIT_BUTTON_SIZE = ICON_SIZE + 2 * PADDING;

type ExitButtonProps = {
  onPress: () => void;
  /** Distance from the top of the screen, which should clear the status bar. */
  top?: number;
};

export default function ExitButton({ onPress, top = 40 }: ExitButtonProps) {
  return (
    <TouchableOpacity
      style={[styles.exitButton, { top }]}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel="Back"
    >
      <Ionicons name="arrow-back" size={ICON_SIZE} color={Colors.light.upperButtonGradient} />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  exitButton: {
    position: 'absolute',
    left: 20,
    zIndex: 10,
    padding: PADDING,
  },
});
