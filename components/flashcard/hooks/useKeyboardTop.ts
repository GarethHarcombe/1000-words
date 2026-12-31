import { useEffect, useState } from 'react';
import { Keyboard, Platform, useWindowDimensions, type KeyboardEvent } from 'react-native';

// Before the keyboard has been seen, guess: a phone keyboard with its suggestions bar
const ESTIMATED_KEYBOARD_SHARE = 0.4;

/**
 * Where the top of the on-screen keyboard is, in window coordinates, whether or not it is
 * open right now. Remembering it lets a layout leave room for the keyboard without moving
 * every time it opens or closes. Null on web, which has no on-screen keyboard to plan for.
 */
export function useKeyboardTop(): number | null {
  const window = useWindowDimensions();
  const [keyboardHeight, setKeyboardHeight] = useState<number | null>(null);

  useEffect(() => {
    if (Platform.OS === 'web') return;

    // iOS says where the keyboard will end up before it moves, so the layout can move with it
    const event = Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
    const subscription = Keyboard.addListener(event, (e: KeyboardEvent) => {
      // A hardware keyboard leaves only a small bar on screen; it's not worth planning for
      if (e.endCoordinates.height > 100) setKeyboardHeight(e.endCoordinates.height);
    });
    return () => subscription.remove();
  }, []);

  if (Platform.OS === 'web') return null;
  return window.height - (keyboardHeight ?? window.height * ESTIMATED_KEYBOARD_SHARE);
}
