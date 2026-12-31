import React from 'react';
import { Image, StyleSheet, TouchableOpacity, View, type ImageSourcePropType } from 'react-native';
import Feather from '@expo/vector-icons/Feather';
import Colors from '@/constants/Colors';

export type Part<K extends string> = {
  key: K;
  label: string;
  image: ImageSourcePropType;
  /** Width over height. Images much wider than they are tall are cropped by the circle. */
  aspect: number;
};

type Props<K extends string> = {
  /** Three parts: the one before, the one after and the selected one are all on show. */
  parts: Part<K>[];
  selected: K;
  onSelect: (key: K) => void;
};

/** Chooses which part of the caravan to change. */
export function PartCarousel<K extends string>({ parts, selected, onSelect }: Props<K>) {
  const index = parts.findIndex((part) => part.key === selected);
  const at = (offset: number) => parts[(index + offset + parts.length) % parts.length];
  const [previous, current, next] = [at(-1), at(0), at(1)];

  return (
    <View style={styles.row}>
      <Arrow name="chevron-left" label="Previous part" onPress={() => onSelect(previous.key)} />
      <PartCircle part={previous} size={74} onPress={() => onSelect(previous.key)} />
      <PartCircle part={current} size={128} selected />
      <PartCircle part={next} size={74} onPress={() => onSelect(next.key)} />
      <Arrow name="chevron-right" label="Next part" onPress={() => onSelect(next.key)} />
    </View>
  );
}

function Arrow({
  name,
  label,
  onPress,
}: {
  name: 'chevron-left' | 'chevron-right';
  label: string;
  onPress: () => void;
}) {
  return (
    <TouchableOpacity
      onPress={onPress}
      style={styles.arrow}
      accessibilityRole="button"
      accessibilityLabel={label}
    >
      <Feather name={name} size={36} color={Colors.light.darkBackground} />
    </TouchableOpacity>
  );
}

function PartCircle({
  part,
  size,
  selected = false,
  onPress,
}: {
  part: Part<string>;
  size: number;
  selected?: boolean;
  onPress?: () => void;
}) {
  const height = size * (part.aspect > 1.5 ? 0.66 : 0.72);
  const width = height * part.aspect;
  const left = part.aspect > 1.5 ? size * 0.14 : (size - width) / 2;

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={selected}
      style={[
        styles.circle,
        { width: size, height: size, borderRadius: size / 2 },
        selected && styles.selected,
      ]}
      accessibilityRole="button"
      accessibilityLabel={part.label}
      aria-selected={selected}
    >
      <Image
        source={part.image}
        style={{ position: 'absolute', left, top: (size - height) / 2, width, height }}
      />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 5 },
  arrow: { width: 40, height: 56, alignItems: 'center', justifyContent: 'center' },
  circle: { overflow: 'hidden', backgroundColor: Colors.light.backgroundGrey },
  selected: { backgroundColor: Colors.light.lowerButtonGradient },
});
