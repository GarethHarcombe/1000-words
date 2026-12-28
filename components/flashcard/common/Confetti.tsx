import React, { useEffect, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';
import Colors from '@/constants/Colors';

export type Celebration = 'stageUp' | 'mastered' | null;

type BurstConfig = {
  count: number;
  duration: number; // Seconds
  spread: number; // Max sideways speed, px/s
  lift: [min: number, max: number]; // Upward launch speed, px/s
};

const BURSTS: Record<NonNullable<Celebration>, BurstConfig> = {
  stageUp: { count: 24, duration: 1.1, spread: 170, lift: [60, 280] },
  mastered: { count: 60, duration: 1.9, spread: 260, lift: [120, 480] },
};

const START_DELAY = 250; // ms, so it goes off as the progress bar fills up
const GRAVITY = 600; // px/s²
const COLORS = [
  Colors.light.correct,
  Colors.light.upperButtonGradient,
  Colors.light.lowerButtonGradient,
  '#E3B448',
  '#DE9270',
];

type Particle = {
  vx: number;
  vy: number;
  spin: number;
  width: number;
  height: number;
  color: string;
};

type ConfettiProps = {
  celebration: Celebration;
  origin: { x: number; y: number };
};

/** Fires a burst when `celebration` is set, and lets it finish even if the user moves on. */
export default function Confetti({ celebration, origin }: ConfettiProps) {
  const [burst, setBurst] = useState<{
    id: number;
    config: BurstConfig;
    origin: { x: number; y: number };
  } | null>(null);
  const nextId = useRef(0);

  useEffect(() => {
    if (celebration) {
      setBurst({ id: nextId.current++, config: BURSTS[celebration], origin });
    }
    // Only a new celebration starts a burst, not a change of origin
  }, [celebration]);

  if (!burst) return null;

  return (
    <View testID="confetti" style={[StyleSheet.absoluteFill, styles.layer]}>
      <Burst
        key={burst.id}
        config={burst.config}
        origin={burst.origin}
        onDone={() => setBurst(null)}
      />
    </View>
  );
}

function Burst({ config, origin, onDone }: {
  config: BurstConfig;
  origin: { x: number; y: number };
  onDone: () => void;
}) {
  const [particles] = useState(() => createParticles(config));
  const time = useSharedValue(0);

  useEffect(() => {
    const durationMs = config.duration * 1000;
    time.value = withDelay(
      START_DELAY,
      withTiming(config.duration, { duration: durationMs, easing: Easing.linear })
    );
    const timeout = setTimeout(onDone, START_DELAY + durationMs + 100);
    return () => clearTimeout(timeout);
  }, []);

  return (
    <View style={{ position: 'absolute', left: origin.x, top: origin.y }}>
      {particles.map((particle, i) => (
        <Piece key={i} particle={particle} time={time} duration={config.duration} />
      ))}
    </View>
  );
}

function Piece({ particle, time, duration }: {
  particle: Particle;
  time: SharedValue<number>;
  duration: number;
}) {
  const { vx, vy, spin, width, height, color } = particle;

  const animatedStyle = useAnimatedStyle(() => {
    const t = time.value;
    const remaining = 1 - t / duration;
    return {
      opacity: t === 0 ? 0 : Math.min(1, remaining * 4), // Fades over the last quarter
      transform: [
        { translateX: vx * t },
        { translateY: vy * t + 0.5 * GRAVITY * t * t },
        { rotate: `${spin * t}deg` },
      ],
    };
  });

  return (
    <Animated.View
      style={[styles.piece, { width, height, backgroundColor: color }, animatedStyle]}
    />
  );
}

function createParticles({ count, spread, lift }: BurstConfig): Particle[] {
  return Array.from({ length: count }, (_, i) => ({
    vx: random(-spread, spread),
    vy: -random(lift[0], lift[1]),
    spin: random(-540, 540),
    width: random(6, 9),
    height: random(8, 13),
    color: COLORS[i % COLORS.length],
  }));
}

function random(min: number, max: number) {
  return min + Math.random() * (max - min);
}

const styles = StyleSheet.create({
  layer: {
    pointerEvents: 'none', // Never blocks the next button
    overflow: 'hidden',
    zIndex: 150,
  },
  piece: {
    position: 'absolute',
    borderRadius: 2,
  },
});
