import React from 'react';
import { StyleSheet, TouchableOpacity } from 'react-native';
import Feather from '@expo/vector-icons/Feather';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { LinearGradient } from 'expo-linear-gradient';
import Colors from '@/constants/Colors';
import { ProfileText } from './ProfileText';

type Props = {
  icon: React.ComponentProps<typeof MaterialCommunityIcons>['name'];
  label: string;
  onPress: () => void;
};

export function MenuRow({ icon, label, onPress }: Props) {
  return (
    <TouchableOpacity onPress={onPress} style={styles.row} accessibilityRole="button">
      <LinearGradient
        colors={[Colors.light.upperButtonGradient, Colors.light.lowerButtonGradient]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={styles.icon}
      >
        <MaterialCommunityIcons name={icon} size={34} color="#fff" />
      </LinearGradient>
      <ProfileText style={styles.label}>{label}</ProfileText>
      <Feather name="chevron-right" size={34} color={Colors.light.darkBackground} />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 9,
    borderBottomWidth: 1,
    borderColor: Colors.light.backgroundGrey,
  },
  icon: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: { flex: 1, marginLeft: 24, textTransform: 'uppercase' },
});
