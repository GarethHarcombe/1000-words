
import React, { useRef, useState, useCallback } from 'react';
import {
  View,
  ImageBackground,
  StyleSheet,
  Dimensions,
  TouchableOpacity,
  Image,
  LayoutChangeEvent,
  Platform,
} from 'react-native';
import { GestureDetector, Gesture } from 'react-native-gesture-handler';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  clamp,
  runOnJS,
  withTiming,
  withDecay,
  cancelAnimation,
  Easing,
} from 'react-native-reanimated';
import type { ViewInstance } from 'react-native';

import rawTowns from '@/data/welsh-towns.json';
import { Town } from '@/constants/Types';

import TownInfo from './townInfo';
import TownPopup, { type PopupOrigin } from './TownPopup';
import Caravan, { Position } from './Caravan';
import { useCaravanAccessories } from '@/contexts/CaravanContext';

import { TownMarker } from './townMarker';
import { ZoomControls } from './ZoomControls';
import InfoBottomSheet from './InfoBottomSheet';
import InfoButton from '@/components/flashcard/common/InfoButton';

import { useUserContext } from "@/contexts/UserContext";
import { images, ImageKey } from "@/assets/images/catalogue";

import { useImageDimensions } from "@/hooks/useImageDimensions";


export function useImage(key: ImageKey) {
  const { language } = useUserContext();
  return images[language]?.[key] ?? images.welsh[key]; // optional fallback
}


const { width: winW, height: winH } = Dimensions.get('window');

const MAX_SCALE = 4;
const ZOOM_BUTTON_STEP = 1.5;
const ZOOM_BUTTON_DURATION = 220;
// Momentum: releases slower than this (px/s) just stop; 0.998 is Reanimated's default,
// close to a native iOS scroll view.
const MIN_FLING_VELOCITY = 50;
const FLING_DECELERATION = 0.998;

// Portrait image intrinsic size
const imgW = 2481;
const imgH = 3508;
const ASPECT = imgW / imgH;

// Base rendered size: match viewport width, derive height from portrait aspect
const baseW = winW;
const baseH = Math.round(baseW / ASPECT);

/**
 * Smallest scale at which the map fully covers a w×h container (no black bars).
 * Must stay below baseW/baseH: the worklet plugin captures them when this is defined.
 */
const coverScale = (w: number, h: number) => {
  'worklet';
  return Math.max(1, w / baseW, h / baseH);
};

// Town pixel conversion at base scale
const scaleX = baseW / imgW;
const scaleY = baseH / imgH;

/**
 * Icon sizes are in map (world) pixels, so they grow and shrink with the map. They were
 * tuned on desktop, where the map is wide; on narrow screens (phones) the same pixel
 * sizes cover far more of the map, so shrink them in proportion below a reference width.
 */
const ICON_REFERENCE_MAP_W = 840;
const ICON_SCALE = Math.min(1, Math.max(0.3, baseW / ICON_REFERENCE_MAP_W));
const MARKER_SIZE = Math.round(40 * ICON_SCALE);
// The caravan shrinks more steeply than the markers (full size only from a 750px-wide
// map), since at the markers' rate it still dominated a phone screen.
const CARAVAN_REFERENCE_MAP_W = 750;
const CARAVAN_SCALE = Math.min(1, Math.max(0.4, baseW / CARAVAN_REFERENCE_MAP_W));
const CARAVAN_SIZE = Math.round(92 * CARAVAN_SCALE);

const towns: Town[] = rawTowns.map(t => ({ ...t })).slice(0, 14);

/** Caravan starts parked just to the right of Conwy (falls back to the first town). */
const startTown = towns.find(t => t.name === 'Conwy') ?? towns[0];
const CARAVAN_START = {
  x: startTown.x * scaleX + MARKER_SIZE / 2 + CARAVAN_SIZE / 2,
  y: startTown.y * scaleY,
};

const townImages: Record<string, any> = {
  '1': require('@/assets/images/town-icons-white/church.png'),
  '2': require('@/assets/images/town-icons-white/armchair.png'),
  '3': require('@/assets/images/town-icons-white/love_spoons.png'),
  '4': require('@/assets/images/town-icons-white/llanfairpg.png'),
  '5': require('@/assets/images/town-icons-white/welsh_cakes.png'),
  '6': require('@/assets/images/town-icons-white/rugby.png'),
  '7': require('@/assets/images/town-icons-white/cottage.png'),
  '8': require('@/assets/images/town-icons-white/coastal_path.png'),
  '9': require('@/assets/images/town-icons-white/braces.png'),
  '10': require('@/assets/images/town-icons-white/snowdonia.png'),
  '11': require('@/assets/images/town-icons-white/tenby.png'),
  '12': require('@/assets/images/town-icons-white/music.png'),
  '13': require('@/assets/images/town-icons-white/gelert.png'),
  '14': require('@/assets/images/town-icons-white/dafard.png'),
  default: require('@/assets/images/adaptive-icon.png'),
};

export default function Map() {
  const { accessories, body, wheels } = useCaravanAccessories();

  
  const containerRef = useRef<ViewInstance>(null);
  const containerWin = useRef({ x: 0, y: 0 });


  // Container layout for local coords and bounds
  const [container, setContainer] = useState({ x: 0, y: 0, w: winW, h: winH });
  const minScale = coverScale(container.w, container.h);

  // Pan and zoom (screen-space translate, world-space scale)
  const scale = useSharedValue(1);
  const savedScale = useSharedValue(1);
  const tx = useSharedValue(0);
  const ty = useSharedValue(0);
  const pinchActive = useSharedValue(false);
  const pinchPointers = useSharedValue(0);
  const panHadPinch = useSharedValue(false);
  const flingingX = useSharedValue(false);
  const flingingY = useSharedValue(false);
  const touchStoppedFling = useSharedValue(false);
  const pinchWorldX = useSharedValue(0);
  const pinchWorldY = useSharedValue(0);
  const hasInitialView = useRef(false);

  const onLayout = useCallback((e: LayoutChangeEvent) => {
    const { x, y, width, height } = e.nativeEvent.layout;
    setContainer({ x, y, w: width, h: height });

    // Start (or, after a resize, stay) zoomed in far enough to fill the container,
    // with the map centred horizontally and its top edge at the top.
    const s = coverScale(width, height);
    if (!hasInitialView.current || scale.value < s) {
      hasInitialView.current = true;
      const nextS = Math.max(s, scale.value);
      const minTX = Math.min(0, width - baseW * nextS);
      const minTY = Math.min(0, height - baseH * nextS);
      const nextTX = scale.value < s ? minTX / 2 : clamp(tx.value, minTX, 0);
      const nextTY = clamp(ty.value, minTY, 0);
      scale.value = savedScale.value = nextS;
      tx.value = nextTX;
      ty.value = nextTY;
    }

    if (Platform.OS === 'web') {
      containerRef.current?.measureInWindow((pageX, pageY) => {
        containerWin.current = { x: pageX, y: pageY };
      });
    }
  }, []);

  // Selection and caravan
  const [selectedTown, setSelectedTown] = useState<Town | null>(null);
  const [isTownPopup, setIsTownPopup] = useState(false);
  const [townOrigin, setTownOrigin] = useState<PopupOrigin>({ x: 0, y: 0, size: 0 });
  const [isInfoOpen, setIsInfoOpen] = useState(false);
  const [targetPosition, setTargetPosition] = useState<Position>({ x: 150, y: 150 });
  const [isMoving, setIsMoving] = useState(false);

  const townToRendered = (t: Town) => ({ x: t.x * scaleX, y: t.y * scaleY });
  const getTownImage = (t: Town) =>
    townImages[String((t as any).stage ?? 'default')] || townImages.default;

  const findTownAtRenderedPoint = (rx: number, ry: number): Town | null => {
    const tapThreshold = 10;
    for (const t of towns) {
      const { x, y } = townToRendered(t);
      if (Math.abs(x - rx) <= tapThreshold && Math.abs(y - ry) <= tapThreshold) return t;
    }
    return null;
  };

  const toLocal = useCallback(
    (clientX: number, clientY: number) => {
      return { x: clientX - container.x, y: clientY - container.y };
    },
    [container]
  );

  /**
   * Bounds for current container and given scale, clamp translate in screen pixels.
   * Must be a worklet: the pan/pinch callbacks call it on the UI thread, and calling a
   * plain JS function from there throws and crashes the app on native.
   */
  const bounds = useCallback(
    (s: number) => {
      'worklet';
      const scaledW = baseW * s;
      const scaledH = baseH * s;

      const effW = container.w;
      const effH = container.h;

      const minTX = effW - scaledW;
      const maxTX = 0;
      const minTY = effH - scaledH;
      const maxTY = 0;

      return {
        minTX: scaledW <= effW ? 0 : minTX,
        maxTX: scaledW <= effW ? 0 : maxTX,
        minTY: scaledH <= effH ? 0 : minTY,
        maxTY: scaledH <= effH ? 0 : maxTY,
      };
    },
    [container]
  );

  const onTownPress = (town: Town) => {
    const rendered = townToRendered(town);
    // Where the town's icon is on screen, for the popup to grow out of
    setTownOrigin({
      x: rendered.x * scale.value + tx.value,
      y: rendered.y * scale.value + ty.value,
      size: MARKER_SIZE * scale.value,
    });
    setIsTownPopup(true);
    // Kept after closing, so the popup still shows the town while it shrinks back
    setSelectedTown(town);
    setTargetPosition(rendered);
    setIsMoving(true);
  };

  const townAction = (town: Town) => {
    setIsTownPopup(false);
    const rendered = townToRendered(town);
    setTargetPosition(rendered);
    setIsMoving(true);
  };

  /** Handle tap in world coordinates (base rendered space) */
  const handleMapTapWorld = useCallback(
    (x: number, y: number) => {
      const inMap =
        Number.isFinite(x) && Number.isFinite(y) && x >= 0 && x <= baseW && y >= 0 && y <= baseH;
      const tapped = inMap ? findTownAtRenderedPoint(x, y) : null;
      if (tapped) {
        onTownPress(tapped); // Opens over the info sheet, which stays open
        return;
      }

      // Anywhere else is outside the info sheet, so closes it
      setIsInfoOpen(false);
      if (!inMap) return;

      setTargetPosition({ x, y });
      setIsMoving(true);
    },
    []
  );

  /**
   * Pinch: keep the map point that was under the fingers when the pinch started under
   * the fingers' current midpoint (so moving the fingers while pinching also pans),
   * clamped to bounds. Focal points are in container coordinates because the detector
   * wraps an untransformed view, not the scaled world view.
   */
  const pinchGesture = Gesture.Pinch()
    .onStart(e => {
      const fx = Number.isFinite(e.focalX) ? e.focalX : container.w / 2;
      const fy = Number.isFinite(e.focalY) ? e.focalY : container.h / 2;
      pinchActive.value = true;
      panHadPinch.value = true;
      pinchPointers.value = e.numberOfPointers;
      savedScale.value = scale.value;
      pinchWorldX.value = (fx - tx.value) / scale.value;
      pinchWorldY.value = (fy - ty.value) / scale.value;
    })
    .onUpdate(e => {
      if (!Number.isFinite(e.focalX) || !Number.isFinite(e.focalY) || !(e.scale > 0)) return;

      // A finger was added or lifted: the focal point jumps to the new midpoint, so
      // re-anchor on the current view instead of treating the jump as movement.
      if (e.numberOfPointers !== pinchPointers.value) {
        pinchPointers.value = e.numberOfPointers;
        savedScale.value = scale.value / e.scale;
        pinchWorldX.value = (e.focalX - tx.value) / scale.value;
        pinchWorldY.value = (e.focalY - ty.value) / scale.value;
        return;
      }

      const newS = clamp(savedScale.value * e.scale, minScale, MAX_SCALE);
      const { minTX, maxTX, minTY, maxTY } = bounds(newS);

      tx.value = clamp(e.focalX - pinchWorldX.value * newS, minTX, maxTX);
      ty.value = clamp(e.focalY - pinchWorldY.value * newS, minTY, maxTY);
      scale.value = newS;
    })
    .onFinalize(() => {
      pinchActive.value = false;
      savedScale.value = scale.value;
    });

  /**
   * Pan (any number of fingers): applies per-frame deltas, so it never overwrites what a
   * pinch did and doesn't jump when it carries on after one. Stands down while a pinch
   * is active, since the pinch already moves the map with the fingers.
   */
  const panGesture = Gesture.Pan()
    .onBegin(() => {
      // Touching the map stops any momentum, like a native scroll view. Remember that
      // this touch did so, so lifting it doesn't also count as a tap on the map.
      touchStoppedFling.value = flingingX.value || flingingY.value;
      // Also stops a zoom-button animation; scale and translate stop together, and any
      // mid-animation state is within bounds (see zoomBy).
      cancelAnimation(tx);
      cancelAnimation(ty);
      cancelAnimation(scale);
      panHadPinch.value = false;
    })
    .onChange(e => {
      if (pinchActive.value) return;
      const { minTX, maxTX, minTY, maxTY } = bounds(scale.value);
      tx.value = clamp(tx.value + e.changeX, minTX, maxTX);
      ty.value = clamp(ty.value + e.changeY, minTY, maxTY);
    })
    .onEnd(e => {
      // Momentum: carry on with the release velocity, decelerating, stopping at the
      // map's edges. Skipped after a pinch, whose release velocity isn't a fling.
      if (panHadPinch.value) return;
      if (Math.hypot(e.velocityX, e.velocityY) < MIN_FLING_VELOCITY) return;

      const { minTX, maxTX, minTY, maxTY } = bounds(scale.value);
      if (maxTX > minTX) {
        flingingX.value = true;
        tx.value = withDecay(
          { velocity: e.velocityX, deceleration: FLING_DECELERATION, clamp: [minTX, maxTX] },
          () => { flingingX.value = false; }
        );
      }
      if (maxTY > minTY) {
        flingingY.value = true;
        ty.value = withDecay(
          { velocity: e.velocityY, deceleration: FLING_DECELERATION, clamp: [minTY, maxTY] },
          () => { flingingY.value = false; }
        );
      }
    });

  /** Tap: invert transform to world coordinates */
  const tapGesture = Gesture.Tap()
    .maxDuration(600)
    .onEnd((e, success) => {
      'worklet';
      if (!success || touchStoppedFling.value) return;

      const worldX = (e.x - tx.value) / scale.value;
      const worldY = (e.y - ty.value) / scale.value;

      runOnJS(handleMapTapWorld)(worldX, worldY);
    });

  const combinedGesture = Gesture.Exclusive(
    Gesture.Simultaneous(pinchGesture, panGesture),
    tapGesture
  );

  /**
   * Zoom buttons: zoom by `factor` keeping the centre of the view fixed, animated.
   * Scale and translate share one easing and both endpoints are within bounds, so every
   * frame in between is too (the bounds are linear in scale).
   */
  const zoomBy = useCallback(
    (factor: number) => {
      const oldS = scale.value;
      const newS = clamp(oldS * factor, minScale, MAX_SCALE);
      if (Math.abs(newS - oldS) < 1e-3) return;

      const cx = container.w / 2;
      const cy = container.h / 2;
      const { minTX, maxTX, minTY, maxTY } = bounds(newS);
      const nextTX = clamp(cx - ((cx - tx.value) / oldS) * newS, minTX, maxTX);
      const nextTY = clamp(cy - ((cy - ty.value) / oldS) * newS, minTY, maxTY);

      const timing = { duration: ZOOM_BUTTON_DURATION, easing: Easing.out(Easing.cubic) };
      scale.value = withTiming(newS, timing);
      tx.value = withTiming(nextTX, timing);
      ty.value = withTiming(nextTY, timing);
    },
    [bounds, container, minScale]
  );

  /** Wheel zoom (web): anchored on cursor, clamp using NEW scale */
  
  
  const onWheel = useCallback((evt: any) => {
    if (Platform.OS !== 'web') return;

    // React synthetic wheel event
    const e = evt.nativeEvent ?? evt;

    // If you want to prevent page scroll while zooming:
    if (typeof evt.preventDefault === 'function') evt.preventDefault();

    const { deltaY, ctrlKey, clientX, clientY } = e;

    const intensity = 0.08 * (ctrlKey ? 2 : 1);
    const dir = deltaY > 0 ? -1 : 1; // wheel up -> zoom in
    const factor = 1 + dir * intensity;

    const oldS = scale.value;
    const newS = clamp(oldS * factor, minScale, MAX_SCALE);
    const ratio = newS / oldS;

    // Compute mouse position relative to the element that has the onWheel handler
    const rect = (evt.currentTarget as any)?.getBoundingClientRect?.();
    if (!rect) return;

    const px = clientX - rect.left;
    const py = clientY - rect.top;

    let nextTX = (1 - ratio) * px + ratio * tx.value;
    let nextTY = (1 - ratio) * py + ratio * ty.value;

    const { minTX, maxTX, minTY, maxTY } = bounds(newS);
    nextTX = clamp(nextTX, minTX, maxTX);
    nextTY = clamp(nextTY, minTY, maxTY);

    tx.value = nextTX;
    ty.value = nextTY;
    scale.value = newS;

    savedScale.value = newS;

    // console.log('scale', scale.value, 'tx', tx.value, 'ty', ty.value, bounds(scale.value));
  }, [bounds, minScale]);


  /**
   * World transform:
   * screen = world * scale + translate
   * Use scale first, then translate so tx/ty are screen pixels and bounds stay simple.
   * This only holds with a top-left transform origin (styles.world), on every platform:
   * the default centre origin on native shifts the scaled map and breaks the pan bounds.
   */

  const worldStyle = useAnimatedStyle(() => {
    return {
      transform: [
        { translateX: tx.value },
        { translateY: ty.value },
        { scale: scale.value },
      ],
    };
  });

  return (
    <View
      ref={containerRef}
      onLayout={onLayout}
      {...(Platform.OS === 'web'
        ? ({ onWheel: onWheel as unknown as (evt: any) => void } as any)
        : {})}
      style={styles.container}
    >
      {/* Detector on an untransformed full-size view so gesture coordinates are container
          coordinates on every platform (iOS reports them in the view's own, unscaled space). */}
      <GestureDetector gesture={combinedGesture}>
        <Animated.View style={StyleSheet.absoluteFill} collapsable={false}>
        <Animated.View style={[styles.world, worldStyle]}>
          <ImageBackground
            source={useImage("mapColour")}
            style={{ width: '100%', height: '100%' }}
            resizeMode="stretch"
          >
            {towns.map((town, idx) => {
              const rendered = townToRendered(town);
              return (
                <TownMarker
                  key={idx}
                  rendered={rendered}
                  size={MARKER_SIZE}
                  source={getTownImage(town)}
                  onPress={() => onTownPress(town)}
                />
              );
            })}

            <Caravan
              targetPosition={targetPosition}
              isMoving={isMoving}
              setIsMoving={setIsMoving}
              accessories={accessories}
              body={body}
              wheels={wheels}
              caravanSize={CARAVAN_SIZE}
              speed={100}
              initialPosition={CARAVAN_START}
            />
          </ImageBackground>
        </Animated.View>
        </Animated.View>
      </GestureDetector>

      <ZoomControls
        scale={scale}
        minScale={minScale}
        maxScale={MAX_SCALE}
        onZoomIn={() => zoomBy(ZOOM_BUTTON_STEP)}
        onZoomOut={() => zoomBy(1 / ZOOM_BUTTON_STEP)}
      />

      <InfoButton
        onPress={() => setIsInfoOpen(true)}
      />

      <View style={[styles.sheetLayer, { zIndex: 100 }]}>
        <InfoBottomSheet isOpen={isInfoOpen} setIsOpen={setIsInfoOpen} />
      </View>

      {/* Over everything, info sheet included */}
      <View style={[styles.sheetLayer, { zIndex: 101 }]}>
        <TownPopup
          isOpen={isTownPopup}
          onClose={() => setIsTownPopup(false)}
          origin={townOrigin}
          container={container}
        >
          {selectedTown && <TownInfo town={selectedTown} action={townAction} />}
        </TownPopup>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'relative',
    flex: 1,
    width: '100%',
    backgroundColor: '#000',
    overflow: 'hidden',
  },
  sheetLayer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    pointerEvents: 'box-none',
  },
  world: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: baseW,
    height: baseH,
    transformOrigin: 'left top',
  },
});
