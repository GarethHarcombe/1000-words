import React from 'react';
import { StyleSheet } from 'react-native';
import BottomSheet from '@/components/BottomSheet';
import { Text, View } from '@/components/Themed';

type InfoBottomSheetProps = {
  isOpen: boolean;
  setIsOpen: (value: React.SetStateAction<boolean>) => void;
};

/**
 * A bottom sheet that explains how the map works
 */
export default function InfoBottomSheet({
  isOpen,
  setIsOpen,
}: InfoBottomSheetProps) {
  return (
    <BottomSheet
      bottomSheetHeight={250}
      isBottomSheetUp={isOpen}
      setIsTownPopup={setIsOpen}
      closeOnOutsidePress={false} // The map closes it on a tap, and still needs to pan and zoom
    >
      <View style={styles.infoContentContainer}>
        <Text style={styles.infoTitle}>How The Map Works</Text>

        <Text style={styles.paragraph}>
          Click and drag or tap to move around the map, and scroll or pinch to zoom in and out.
        </Text>
        <Text style={styles.paragraph}>
          Each town on the map has a different category of words to practice. Use your coins to unlock new towns and explore more words!
        </Text>
      </View>
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  infoContentContainer: {
    paddingTop: 10,
    paddingHorizontal: 16,
  },
  infoTitle: {
    fontSize: 30,
    fontWeight: '400',
    marginBottom: 16,
    textAlign: 'center',
  },
  paragraph: {
    fontSize: 14,
    lineHeight: 20,
    color: '#444',
    marginBottom: 10,
  },
});
