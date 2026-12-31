import React, { memo, useMemo, useState } from 'react';
import { Animated, FlatList, StyleSheet, TextInput, TouchableOpacity, View } from 'react-native';
import Feather from '@expo/vector-icons/Feather';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import Colors from '@/constants/Colors';
import type { Word } from '@/constants/Types';
import ProgressBar from '@/components/flashcard/common/ProgressBar';
import { ProfileHeader } from '@/components/profile/ProfileHeader';
import { ProfileText } from '@/components/profile/ProfileText';
import { SlidingToggle } from '@/components/profile/SlidingToggle';
import { LANGUAGE_NAMES, useUserContext } from '@/contexts/UserContext';
import { useWords } from '@/contexts/WordContext';
import { STREAK_TO_ADVANCE } from '@/utils/wordScheduler';
import { listSeenWords, type WordSort } from '@/utils/wordList';

export default function AllWordsScreen() {
  const insets = useSafeAreaInsets();
  const { words } = useWords();
  const { language } = useUserContext();
  const [query, setQuery] = useState('');
  const [searching, setSearching] = useState(false);
  const [sort, setSort] = useState<WordSort>('progress');

  const listed = useMemo(() => listSeenWords(words, query, sort), [words, query, sort]);
  const seen = useMemo(() => words.filter((w) => w.stage > 0).length, [words]);

  return (
    <FlatList
      style={styles.screen}
      contentContainerStyle={[
        styles.column,
        { paddingTop: insets.top + 8, paddingBottom: insets.bottom + 32 },
      ]}
      data={listed}
      keyExtractor={(word) => String(word.index)}
      renderItem={({ item }) => <WordRow word={item} />}
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="on-drag"
      ListHeaderComponent={
        <>
          <ProfileHeader title="All words" subtitle={`${seen} seen`} showBack backTo="/profile/progress" />
          <View style={styles.controls}>
            <View style={[styles.search, searching && styles.searching]}>
              <Feather name="search" size={22} color={Colors.light.darkBackground} />
              <TextInput
                value={query}
                onChangeText={setQuery}
                onFocus={() => setSearching(true)}
                onBlur={() => setSearching(false)}
                placeholder={`Search ${LANGUAGE_NAMES[language]} or English`}
                placeholderTextColor={Colors.light.subtitle}
                autoCapitalize="none"
                autoCorrect={false}
                style={styles.input}
              />
              {query !== '' && (
                <TouchableOpacity
                  onPress={() => setQuery('')}
                  hitSlop={12}
                  accessibilityRole="button"
                  accessibilityLabel="Clear search"
                >
                  <Feather name="x" size={22} color={Colors.light.darkBackground} />
                </TouchableOpacity>
              )}
            </View>
            <View>
              <ProfileText style={styles.sortLabel}>Sort by</ProfileText>
              <SlidingToggle
                options={[
                  { key: 'alphabetical', label: 'A–Z' },
                  { key: 'progress', label: 'Progress' },
                ]}
                selected={sort}
                onSelect={setSort}
              />
            </View>
          </View>
        </>
      }
      ListEmptyComponent={
        <ProfileText style={styles.empty}>
          {seen === 0
            ? 'Words you learn with the flashcards will appear here.'
            : 'No words match your search.'}
        </ProfileText>
      }
    />
  );
}

const WordRow = memo(function WordRow({ word }: { word: Word }) {
  // Shown part full even before the first right answer, as it is on the flashcards
  const width = useMemo(() => {
    const percent = (0.1 + (0.9 * word.streak) / STREAK_TO_ADVANCE) * 100;
    return new Animated.Value(1).interpolate({
      inputRange: [0, 1],
      outputRange: ['0%', `${percent}%`],
    });
  }, [word.streak]);

  return (
    <View style={styles.word}>
      <ProfileText style={styles.foreign}>{word.foreign}</ProfileText>
      <ProfileText style={styles.native}>{word.native}</ProfileText>
      <ProgressBar word={word} widthInterpolated={width} />
    </View>
  );
});

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: Colors.light.background },
  column: { width: '100%', maxWidth: 500, alignSelf: 'center' },
  controls: { gap: 16, paddingHorizontal: 20, paddingTop: 24, paddingBottom: 8 },
  search: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    height: 56,
    paddingHorizontal: 16,
    borderRadius: 18,
    borderWidth: 2,
    borderColor: Colors.light.backgroundGrey,
  },
  searching: { borderColor: Colors.light.darkBackground },
  input: {
    flex: 1,
    // The border shows focus instead of the browser's outline
    outlineStyle: 'solid',
    outlineWidth: 0,
    minWidth: 0,
    height: '100%',
    fontFamily: 'Karla',
    fontSize: 20,
    color: Colors.light.text,
  },
  sortLabel: { marginBottom: 6, fontSize: 17, color: Colors.light.subtitle },
  word: {
    marginHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderColor: Colors.light.backgroundGrey,
  },
  foreign: { fontSize: 26 },
  native: { marginTop: 2, marginBottom: 12, fontSize: 18, color: Colors.light.subtitle },
  empty: { padding: 32, fontSize: 20, textAlign: 'center', color: Colors.light.subtitle },
});
