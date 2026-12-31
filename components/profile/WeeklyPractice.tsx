import React from 'react';
import { StyleSheet, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Colors from '@/constants/Colors';
import type { PracticeDay } from '@/utils/practiceLog';
import { ProfileText } from './ProfileText';

/** One pill for each day of the week, filled in on the days with some practice. */
export function WeeklyPractice({ days }: { days: PracticeDay[] }) {
  return (
    <View style={styles.row}>
      {days.map((day) => (
        <View
          key={day.key}
          style={styles.day}
          accessible
          accessibilityLabel={`${day.name}, ${day.practised ? 'practised' : 'not practised'}`}
        >
          <ProfileText style={styles.initial}>{day.initial}</ProfileText>
          {day.practised ? (
            <LinearGradient
              colors={[Colors.light.upperButtonGradient, Colors.light.lowerButtonGradient]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.dot}
            />
          ) : (
            <View style={[styles.dot, styles.emptyDot]} />
          )}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', justifyContent: 'space-between', gap: 6 },
  day: {
    flex: 1,
    maxWidth: 52,
    alignItems: 'center',
    gap: 4,
    paddingTop: 10,
    paddingBottom: 9,
    borderRadius: 26,
    backgroundColor: Colors.light.backgroundGrey,
  },
  initial: { color: Colors.light.text },
  dot: { width: 24, height: 24, borderRadius: 12 },
  emptyDot: { borderWidth: 1, borderColor: Colors.light.darkBackground },
});
