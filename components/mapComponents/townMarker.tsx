import { TouchableOpacity, Image, StyleSheet, Platform } from 'react-native';
import Colors from '@/constants/Colors';

export function TownMarker({
  rendered,
  size = 40,
  source,
  onPress,
}: {
  rendered: { x: number; y: number };
  /** Marker diameter in map pixels. */
  size?: number;
  source: any;
  onPress: () => void;
}) {
  const half = size / 2;
  // Keep the touch target at least ~44px across even when the marker is drawn smaller.
  const slop = Math.max(10, (44 - size) / 2);

  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.7}
      style={[
        styles.townMarker,
        {
          top: rendered.y - half,
          left: rendered.x - half,
          width: size,
          height: size,
          padding: Math.max(2, Math.round(size * 0.1)),
        },
      ]}
      hitSlop={{ top: slop, bottom: slop, left: slop, right: slop }}
    >
      <Image source={source} style={{ width: '100%', height: '100%' }} resizeMode="contain" />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  townMarker: {
    position: 'absolute',
    borderRadius: 100,
    // borderWidth: 1,
    // borderColor: '#222',
    // elevation: 5,
    // shadowColor: '#000',
    // shadowOffset: { width: 0, height: 2 },
    // shadowOpacity: 0.25,
    // shadowRadius: 3.84,
    backgroundColor: Colors.light.darkBackground,
    cursor: Platform.OS === 'web' ? 'pointer' : undefined,
    zIndex: 20,
  },
});
