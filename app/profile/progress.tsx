import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import Colors from '@/constants/Colors';
import { MenuRow } from '@/components/profile/MenuRow';
import { BackButton } from '@/components/profile/ProfileHeader';
import { ProgressCarousel } from '@/components/profile/ProgressCarousel';

export default function ProgressScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  return (
    <View style={styles.screen}>
      <ScrollView contentContainerStyle={{ alignItems: 'center', paddingBottom: insets.bottom + 32 }}>
        <ProgressCarousel />
        <View style={styles.rows}>
          <MenuRow icon="cards-outline" label="All words" onPress={() => router.push('/all-words')} />
        </View>
      </ScrollView>
      {/* As wide as the carousel, so the white arrow stays on its dark band in wide windows */}
      <View style={[styles.back, { top: insets.top + 8 }]} pointerEvents="box-none">
        <BackButton color="#fff" />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: Colors.light.background },
  back: {
    position: 'absolute',
    alignSelf: 'center',
    width: '100%',
    maxWidth: 450,
    paddingHorizontal: 20,
  },
  rows: {
    width: '100%',
    maxWidth: 500,
    paddingHorizontal: 20,
  },
});
