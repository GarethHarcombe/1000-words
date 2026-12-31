// The menu: this week's practice, and the way in to everything else about the user
import React from 'react';
import { Image, ScrollView, StyleSheet, TouchableOpacity, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useIsFocused } from 'expo-router/react-navigation';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import Colors from '@/constants/Colors';
import { BODIES } from '@/components/caravan/accessories';
import { MenuRow } from '@/components/profile/MenuRow';
import { ProfileHeader } from '@/components/profile/ProfileHeader';
import { ProfileText } from '@/components/profile/ProfileText';
import { WeeklyPractice } from '@/components/profile/WeeklyPractice';
import { useCaravanAccessories } from '@/contexts/CaravanContext';
import { usePractice } from '@/contexts/PracticeContext';
import { getPracticeWeek } from '@/utils/practiceLog';

export default function MenuScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { body } = useCaravanAccessories();
  const { log } = usePractice();
  // Renders again when the tab is opened, so the week is right if the date has changed
  useIsFocused();

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={[styles.content, { paddingTop: insets.top + 24 }]}
    >
      <View style={styles.column}>
        <ProfileHeader title="Menu" subtitle="Weekly practise" />
        <View style={styles.week}>
          <WeeklyPractice days={getPracticeWeek(log, new Date())} />
        </View>
      </View>

      <LinearGradient
        colors={[Colors.light.lowerButtonGradient, Colors.light.upperButtonGradient]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={styles.band}
      >
        <TouchableOpacity
          onPress={() => router.push('/profile/caravan')}
          activeOpacity={0.8}
          style={styles.caravanCard}
          accessibilityRole="button"
          accessibilityLabel="Customise my caravan"
        >
          <View style={styles.caravanCircle}>
            <Image source={BODIES[body].full} style={styles.caravanImage} />
          </View>
          <View style={styles.caravanText}>
            <ProfileText style={styles.customise}>customise</ProfileText>
            <ProfileText style={styles.myCaravan} numberOfLines={1} adjustsFontSizeToFit>
              MY CARAVAN
            </ProfileText>
          </View>
        </TouchableOpacity>
      </LinearGradient>

      <View style={[styles.column, styles.rows]}>
        <View style={styles.rowsTop} />
        <MenuRow icon="web" label="Language" onPress={() => router.push('/profile/language')} />
        <MenuRow
          icon="cog-outline"
          label="Settings"
          onPress={() => router.push('/profile/settings')}
        />
        <MenuRow
          icon="trophy-outline"
          label="Progress"
          onPress={() => router.push('/profile/progress')}
        />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: Colors.light.background },
  // The space at the bottom keeps the last row clear of the raised tab icon
  content: { paddingBottom: 64 },
  column: { width: '100%', maxWidth: 500, alignSelf: 'center' },
  week: { paddingHorizontal: 20, paddingTop: 18, paddingBottom: 28 },
  band: { paddingVertical: 22, paddingHorizontal: 20, alignItems: 'center' },
  caravanCard: {
    width: '100%',
    maxWidth: 460,
    minHeight: 116,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 20,
    backgroundColor: Colors.light.background,
  },
  caravanCircle: {
    width: 76,
    height: 76,
    borderRadius: 38,
    overflow: 'hidden',
    backgroundColor: Colors.light.lowerButtonGradient,
  },
  caravanImage: { position: 'absolute', left: 9, top: 10, width: 132, height: 56 },
  caravanText: { flex: 1, marginLeft: 16 },
  customise: { fontSize: 26, color: Colors.light.text },
  myCaravan: { fontSize: 34 },
  rows: { paddingHorizontal: 20, paddingTop: 32 },
  rowsTop: { height: 1, backgroundColor: Colors.light.backgroundGrey },
});
