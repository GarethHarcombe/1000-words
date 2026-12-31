import { View, Text, ScrollView } from '@/components/Themed';
import { Pressable, StyleSheet } from 'react-native';
import { useEffect, useState } from 'react';
import Colors from '@/constants/Colors';
import { GestureDetector, Gesture } from 'react-native-gesture-handler';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  runOnJS,
} from 'react-native-reanimated';
import { View as DefaultView } from 'react-native';



// Extra sheet hidden below the screen edge, so pulling the sheet up past its open
// position (or the spring overshooting) reveals more sheet rather than a gap.
const OVERDRAG_BUFFER = 100;
const SHEET_PADDING = 20;

export type BottomSheetProps = {
        bottomSheetHeight: number;
        isBottomSheetUp: boolean;
        setIsTownPopup: (value: React.SetStateAction<boolean>) => void;
        /** Close when the screen outside the sheet is tapped. Off where the screen behind
         *  needs its own touches, like the map, which closes the sheet on a tap itself. */
        closeOnOutsidePress?: boolean;
    } & Omit<React.ComponentProps<typeof DefaultView>, 'ref'>;

    
export default function BottomSheet (props: BottomSheetProps) {
    const {
        style, bottomSheetHeight, isBottomSheetUp, setIsTownPopup, closeOnOutsidePress = true,
        ...otherProps
    } = props;

    // Only scroll (and bounce) when the content is taller than the sheet; a sheet whose
    // content fits should feel fixed.
    const [viewportH, setViewportH] = useState(0);
    const [contentH, setContentH] = useState(0);
    const canScroll = contentH > viewportH + 1;
    // const backgroundColor = useThemeColor({ light: lightColor, dark: darkColor }, 'background');

    const DAMPING = 55;
    const STIFFNESS = 300;

    const bottomSheetTranslateY = useSharedValue(bottomSheetHeight);


    // Function to close the bottom sheet
    const closeBottomSheet = () => {
        bottomSheetTranslateY.value = withSpring(bottomSheetHeight, {
        damping: DAMPING,
        stiffness: STIFFNESS,
    });
        setIsTownPopup(false);
    // setSelectedTown(null);
    };

    const openBottomSheet = () => {
        bottomSheetTranslateY.value = withSpring(0, {
        damping: DAMPING,
        stiffness: STIFFNESS,
        });
    };

    useEffect(() => {
        if(isBottomSheetUp)
        {
            openBottomSheet();
        } else {
            closeBottomSheet();
        }
    }, [isBottomSheetUp])

    // Bottom sheet drag gesture
    const bottomSheetGesture = Gesture.Pan()
    .onUpdate((event) => {
        let newTranslateY = event.translationY;

        if (newTranslateY <= 0) {
            // Overextending upwards, apply resistance
            const resistance = 0.5; // Lower = more resistance
            const overdrag = Math.abs(newTranslateY);
            // Use a non-linear function for resistance
            newTranslateY = -Math.pow(overdrag, resistance);
        } else {
            // Dragging down, allow up to bottomSheetHeight (which is negative)
            newTranslateY = Math.min(newTranslateY, Math.abs(bottomSheetHeight));
        }

        bottomSheetTranslateY.value = newTranslateY;
    })
    .onEnd((event) => {
        if (event.translationY > bottomSheetHeight / 3) {
        // Close the sheet if dragged down more than 1/3
        runOnJS(closeBottomSheet)();
        } else {
        // Otherwise snap back to open position
        bottomSheetTranslateY.value = withSpring(0, {
            damping: DAMPING,
            stiffness: STIFFNESS,
        });
        }
    });

    // Animated style for the bottom sheet
    const bottomSheetStyle = useAnimatedStyle(() => {
        return {
        transform: [{ translateY: bottomSheetTranslateY.value }],
        };
    });
    
    return (
    <>
    {isBottomSheetUp && closeOnOutsidePress && (
        // Invisible, covering everything else on the screen while the sheet is open
        <Pressable
            style={styles.backdrop}
            onPress={() => setIsTownPopup(false)}
            accessibilityRole="button"
            accessibilityLabel="Close"
        />
    )}
    <GestureDetector gesture={bottomSheetGesture}>
        <Animated.View style={[styles.bottomSheet, { height: bottomSheetHeight + OVERDRAG_BUFFER }, bottomSheetStyle]}>
            <View style={[styles.bottomSheetHandle]}/>
            
            <ScrollView
                style={[style]}
                {...otherProps}
                scrollEnabled={canScroll}
                bounces={canScroll}
                onLayout={(e) => {
                    setViewportH(e.nativeEvent.layout.height);
                    otherProps.onLayout?.(e);
                }}
                onContentSizeChange={(_w, h) => setContentH(h)}
            >


            </ScrollView>
        </Animated.View>
    </GestureDetector>
    </>
    )};

const styles = StyleSheet.create({
  backdrop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 100, // Same as the sheet, which comes after it so stays on top
  },
      // Bottom sheet styles
  bottomSheet: {
    position: 'absolute',
    bottom: -5 - OVERDRAG_BUFFER,
    width: '100%',
    height: '100%',
    alignSelf: 'center',
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: SHEET_PADDING,
    paddingBottom: SHEET_PADDING + OVERDRAG_BUFFER,
    maxWidth: 1000,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -3 },
    shadowOpacity: 0.27,
    shadowRadius: 4.65,
    elevation: 6,
    zIndex: 100,
  },
  bottomSheetHandle: {
    width: 40,
    height: 5,
    backgroundColor: '#ccc',
    borderRadius: 3,
    alignSelf: 'center',
    // marginBottom: 5,
  },
});