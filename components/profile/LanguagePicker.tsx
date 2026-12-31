import React from 'react';
import { StyleSheet, TouchableOpacity, View } from 'react-native';
import Feather from '@expo/vector-icons/Feather';

import Colors from '@/constants/Colors';
import { LANGUAGE_NAMES, useUserContext, type Language } from '@/contexts/UserContext';
import { ProfileText } from './ProfileText';

const LANGUAGES: { key: Language; name: string }[] = [
  { key: 'welsh', name: 'Cymraeg' },
  { key: 'spanish', name: 'Español' },
  { key: 'maori', name: 'Te reo Māori' },
];

export const LanguagePicker = () => {
  const { language, setLanguage } = useUserContext();

  return (
    <View accessibilityRole="radiogroup" style={styles.list}>
      {LANGUAGES.map(({ key, name }) => {
        const isSelected = key === language;
        return (
          <TouchableOpacity
            key={key}
            onPress={() => setLanguage(key)}
            style={[styles.card, isSelected && styles.selectedCard]}
            accessibilityRole="radio"
            accessibilityLabel={LANGUAGE_NAMES[key]}
            aria-checked={isSelected}
          >
            <View style={styles.names}>
              <ProfileText style={styles.name}>{name}</ProfileText>
              <ProfileText style={styles.english}>{LANGUAGE_NAMES[key]}</ProfileText>
            </View>
            {isSelected && <Feather name="check" size={30} color={Colors.light.darkBackground} />}
          </TouchableOpacity>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  list: { gap: 14 },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 88,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 18,
    borderWidth: 4,
    borderColor: Colors.light.backgroundGrey,
  },
  selectedCard: { borderColor: Colors.light.darkBackground },
  names: { flex: 1 },
  name: { fontSize: 28 },
  english: { fontSize: 18, color: Colors.light.subtitle },
});
