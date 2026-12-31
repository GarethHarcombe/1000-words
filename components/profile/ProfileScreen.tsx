import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Colors from '@/constants/Colors';
import { ProfileHeader } from './ProfileHeader';

type Props = React.PropsWithChildren<{ title: string; subtitle: string }>;

/** A scrolling page opened from the menu. */
export function ProfileScreen({ title, subtitle, children }: Props) {
  const insets = useSafeAreaInsets();

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={{ paddingTop: insets.top + 8, paddingBottom: insets.bottom + 32 }}
    >
      <View style={styles.column}>
        <ProfileHeader title={title} subtitle={subtitle} showBack />
        <View style={styles.content}>{children}</View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: Colors.light.background },
  column: { width: '100%', maxWidth: 500, alignSelf: 'center' },
  content: { paddingHorizontal: 20, paddingTop: 24 },
});
