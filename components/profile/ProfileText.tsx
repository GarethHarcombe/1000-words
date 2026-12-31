import React from 'react';
import { StyleSheet, Text, type TextProps } from 'react-native';
import Colors from '@/constants/Colors';

/** The large bold title at the top of a profile screen. */
export function ProfileTitle({ style, ...props }: TextProps) {
  return (
    <Text
      accessibilityRole="header"
      numberOfLines={1}
      adjustsFontSizeToFit
      {...props}
      style={[styles.title, style]}
    />
  );
}

export function ProfileText({ style, ...props }: TextProps) {
  return <Text {...props} style={[styles.text, style]} />;
}

const styles = StyleSheet.create({
  title: {
    fontFamily: 'RobotoBold',
    fontSize: 52,
    lineHeight: 60,
    textAlign: 'center',
    textTransform: 'uppercase',
    color: Colors.light.midButtonGradient,
  },
  text: {
    fontFamily: 'Karla',
    fontSize: 24,
    color: Colors.light.darkBackground,
  },
});
