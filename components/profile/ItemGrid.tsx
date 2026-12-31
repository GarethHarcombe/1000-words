import React, { useRef, useState } from 'react';
import {
  Image,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  View,
  type ImageSourcePropType,
} from 'react-native';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import Colors from '@/constants/Colors';

export type GridItem<K extends string> = { key: K; label: string; image: ImageSourcePropType };

type Props<K extends string> = {
  items: GridItem<K>[];
  selected: K[];
  onPress: (key: K) => void;
  paddingBottom?: number;
};

const COLUMNS = 3;
const GAP = 12;
const PADDING = 12;
const SCROLL_BAR_WIDTH = 24;
const SCROLL_STEP = 120;

/** A grid of things to choose from, with an always visible scroll bar if they don't all fit. */
export function ItemGrid<K extends string>({ items, selected, onPress, paddingBottom = 0 }: Props<K>) {
  const scroller = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const [width, setWidth] = useState(0);
  const [viewHeight, setViewHeight] = useState(0);
  const [contentHeight, setContentHeight] = useState(0);
  const [offset, setOffset] = useState(0);
  const [trackHeight, setTrackHeight] = useState(0);

  const overflow = contentHeight - viewHeight;
  const cardWidth =
    (width - PADDING * 2 - SCROLL_BAR_WIDTH - GAP * (COLUMNS - 1)) / COLUMNS;
  const progress = overflow > 0 ? Math.min(1, Math.max(0, offset / overflow)) : 0;
  const thumbHeight = trackHeight * Math.min(1, viewHeight / (contentHeight || 1));

  const scrollBy = (distance: number) =>
    scroller.current?.scrollTo({
      y: Math.min(overflow, Math.max(0, offset + distance)),
      animated: true,
    });

  return (
    <View
      style={styles.panel}
      onLayout={(e) => {
        setWidth(e.nativeEvent.layout.width);
        setViewHeight(e.nativeEvent.layout.height);
      }}
    >
      <ScrollView
        ref={scroller}
        showsVerticalScrollIndicator={false}
        scrollEventThrottle={16}
        onScroll={(e) => setOffset(e.nativeEvent.contentOffset.y)}
        onContentSizeChange={(_, height) => setContentHeight(height)}
        contentContainerStyle={[styles.grid, { paddingBottom: PADDING + paddingBottom }]}
      >
        {width > 0 &&
          items.map((item) => {
            const isSelected = selected.includes(item.key);
            return (
              <TouchableOpacity
                key={item.key}
                onPress={() => onPress(item.key)}
                activeOpacity={0.8}
                style={[styles.card, { width: cardWidth }, isSelected && styles.selectedCard]}
                accessibilityRole="button"
                accessibilityLabel={item.label}
                aria-selected={isSelected}
              >
                <Image source={item.image} style={styles.image} resizeMode="contain" />
              </TouchableOpacity>
            );
          })}
      </ScrollView>

      {overflow > 1 && (
        <View style={[styles.scrollBar, { bottom: paddingBottom }]}>
          <TouchableOpacity onPress={() => scrollBy(-SCROLL_STEP)} accessibilityLabel="Scroll up">
            <MaterialCommunityIcons name="menu-up" size={32} color="#fff" />
          </TouchableOpacity>
          <View
            style={styles.track}
            onLayout={(e) => setTrackHeight(e.nativeEvent.layout.height)}
          >
            <View
              style={[
                styles.thumb,
                { height: thumbHeight, top: progress * (trackHeight - thumbHeight) },
              ]}
            />
          </View>
          <TouchableOpacity onPress={() => scrollBy(SCROLL_STEP)} accessibilityLabel="Scroll down">
            <MaterialCommunityIcons name="menu-down" size={32} color="#fff" />
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  panel: { flex: 1, backgroundColor: Colors.light.backgroundGrey },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    columnGap: GAP,
    rowGap: GAP * 1.5,
    paddingTop: 20,
    paddingLeft: PADDING,
    paddingRight: PADDING + SCROLL_BAR_WIDTH,
  },
  card: {
    aspectRatio: 1.05,
    padding: 10,
    borderRadius: 18,
    borderWidth: 4,
    borderColor: Colors.light.background,
    backgroundColor: Colors.light.background,
  },
  selectedCard: { borderColor: Colors.light.darkBackground },
  image: { width: '100%', height: '100%' },
  scrollBar: {
    position: 'absolute',
    top: 0,
    right: 2,
    width: 32,
    alignItems: 'center',
  },
  track: { flex: 1, width: 10 },
  thumb: { position: 'absolute', width: 10, borderRadius: 3, backgroundColor: '#fff' },
});
