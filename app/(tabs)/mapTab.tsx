import { StyleSheet } from 'react-native';

import { View } from '@/components/Themed';
import Map from '@/components/mapComponents/Map';

// The info button and its sheet live inside Map, so its sheets can be stacked
// (most recently opened on top).
export default function MapScreen() {
  return (
    <View style={styles.container}>
      <Map/>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
