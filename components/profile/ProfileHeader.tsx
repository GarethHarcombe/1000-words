import React from 'react';
import { StyleSheet, TouchableOpacity, View } from 'react-native';
import Feather from '@expo/vector-icons/Feather';
import { useRouter, type Href } from 'expo-router';
import Colors from '@/constants/Colors';
import { ProfileText, ProfileTitle } from './ProfileText';

type Props = {
  title: string;
  subtitle: string;
  showBack?: boolean;
  /** The screen this one was opened from; the menu unless given. */
  backTo?: Href;
};

export function ProfileHeader({ title, subtitle, showBack = false, backTo }: Props) {
  return (
    <View style={styles.header}>
      {showBack && <BackButton to={backTo} />}
      <ProfileTitle>{title}</ProfileTitle>
      <View style={styles.subtitleRow}>
        <ProfileText style={styles.subtitle} numberOfLines={1} adjustsFontSizeToFit>
          {subtitle}
        </ProfileText>
      </View>
    </View>
  );
}

type BackButtonProps = { color?: string; to?: Href };

export function BackButton({
  color = Colors.light.darkBackground,
  to = '/profileTab',
}: BackButtonProps) {
  const router = useRouter();
  // Names the screen because, after a refresh on web, plain "back" leads to the flashcards
  const goBack = () => router.dismissTo(to);

  return (
    <TouchableOpacity
      onPress={goBack}
      style={styles.back}
      accessibilityRole="button"
      accessibilityLabel="Back"
    >
      <Feather name="chevron-left" size={32} color={color} />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  header: { paddingHorizontal: 20 },
  back: {
    width: 44,
    height: 44,
    marginLeft: -10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  subtitleRow: {
    marginTop: 8,
    paddingVertical: 6,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: Colors.light.backgroundGrey,
  },
  subtitle: { fontSize: 36, textAlign: 'center', textTransform: 'uppercase' },
});
