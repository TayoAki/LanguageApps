import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Easing, StyleSheet, Text, View, useWindowDimensions, type StyleProp, type TextStyle, type ViewStyle } from 'react-native';
import Svg, { Circle } from 'react-native-svg';

import { useTheme } from '../AppContext';
import { shade, withAlpha } from '../theme/theme';

/** Animated progress bar with a glossy highlight. */
export function ProgressBar({
  value,
  color,
  height = 16,
  track,
  style,
}: {
  value: number;
  color?: string;
  height?: number;
  track?: string;
  style?: StyleProp<ViewStyle>;
}) {
  const t = useTheme();
  const anim = useRef(new Animated.Value(value)).current;
  useEffect(() => {
    Animated.spring(anim, { toValue: Math.max(0, Math.min(1, value)), useNativeDriver: false, friction: 9, tension: 60 }).start();
  }, [value, anim]);
  const fill = color ?? t.colors.primary;
  const width = anim.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] });
  return (
    <View
      accessibilityRole="progressbar"
      accessibilityValue={{ min: 0, max: 100, now: Math.round(value * 100) }}
      style={[{ height, borderRadius: height / 2, backgroundColor: track ?? t.colors.surfaceAlt, overflow: 'hidden' }, style]}
    >
      <Animated.View style={{ width, height, borderRadius: height / 2, backgroundColor: fill }}>
        <View
          style={{
            position: 'absolute',
            left: height / 2,
            right: height / 2,
            top: height * 0.22,
            height: Math.max(3, height * 0.22),
            borderRadius: 3,
            backgroundColor: withAlpha('#FFFFFF', 0.35),
          }}
        />
      </Animated.View>
    </View>
  );
}

/** Circular progress ring. */
export function Ring({
  value,
  size = 40,
  stroke = 5,
  color,
  track,
  children,
}: {
  value: number;
  size?: number;
  stroke?: number;
  color?: string;
  track?: string;
  children?: React.ReactNode;
}) {
  const t = useTheme();
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const v = Math.max(0, Math.min(1, value));
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={size} height={size} style={StyleSheet.absoluteFill}>
        <Circle cx={size / 2} cy={size / 2} r={r} stroke={track ?? t.colors.surfaceAlt} strokeWidth={stroke} fill="none" />
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke={color ?? t.colors.accent}
          strokeWidth={stroke}
          fill="none"
          strokeLinecap="round"
          strokeDasharray={`${c} ${c}`}
          strokeDashoffset={c * (1 - v)}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      </Svg>
      {children}
    </View>
  );
}

/** Number that counts up when it appears. */
export function CountUp({ to, from = 0, duration = 900, prefix = '', suffix = '', style }: { to: number; from?: number; duration?: number; prefix?: string; suffix?: string; style?: StyleProp<TextStyle> }) {
  const [v, setV] = useState(from);
  useEffect(() => {
    const anim = new Animated.Value(from);
    const id = anim.addListener(({ value }) => setV(Math.round(value)));
    Animated.timing(anim, { toValue: to, duration, easing: Easing.out(Easing.cubic), useNativeDriver: false }).start();
    return () => anim.removeListener(id);
  }, [to, from, duration]);
  return (
    <Text style={style}>
      {prefix}
      {v}
      {suffix}
    </Text>
  );
}

/** Gentle repeating scale pulse, for the "start here" lesson. */
export function Pulse({ children, active = true, style }: { children: React.ReactNode; active?: boolean; style?: StyleProp<ViewStyle> }) {
  const s = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    if (!active) return;
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(s, { toValue: 1.07, duration: 700, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
        Animated.timing(s, { toValue: 1, duration: 700, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [active, s]);
  return <Animated.View style={[style, { transform: [{ scale: s }] }]}>{children}</Animated.View>;
}

/** Pops its child in with a springy scale. */
export function PopIn({ children, delay = 0, style }: { children: React.ReactNode; delay?: number; style?: StyleProp<ViewStyle> }) {
  const s = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.sequence([Animated.delay(delay), Animated.spring(s, { toValue: 1, friction: 5, tension: 120, useNativeDriver: true })]).start();
  }, [delay, s]);
  return <Animated.View style={[style, { opacity: s, transform: [{ scale: s }] }]}>{children}</Animated.View>;
}

/** Slides content up and fades it in. */
export function FadeUp({ children, delay = 0, style }: { children: React.ReactNode; delay?: number; style?: StyleProp<ViewStyle> }) {
  const a = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(a, { toValue: 1, duration: 380, delay, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start();
  }, [a, delay]);
  const translateY = a.interpolate({ inputRange: [0, 1], outputRange: [18, 0] });
  return <Animated.View style={[style, { opacity: a, transform: [{ translateY }] }]}>{children}</Animated.View>;
}

/** Horizontal shake, triggered whenever `trigger` changes. */
export function Shake({ trigger, children, style }: { trigger: number; children: React.ReactNode; style?: StyleProp<ViewStyle> }) {
  const x = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (!trigger) return;
    Animated.sequence(
      [10, -10, 7, -7, 3, 0].map((v) => Animated.timing(x, { toValue: v, duration: 45, useNativeDriver: true })),
    ).start();
  }, [trigger, x]);
  return <Animated.View style={[style, { transform: [{ translateX: x }] }]}>{children}</Animated.View>;
}

interface Particle {
  x: number;
  delay: number;
  color: string;
  size: number;
  spin: number;
  drift: number;
  round: boolean;
}

/** Celebratory confetti burst that falls from the top of its container. */
export function Confetti({ count = 36, colors }: { count?: number; colors?: string[] }) {
  const t = useTheme();
  const { width, height } = useWindowDimensions();
  const palette = colors ?? [t.colors.primary, t.colors.secondary, t.colors.accent, t.colors.success, shade(t.colors.primary, 0.4)];
  const particles = useMemo<Particle[]>(
    () =>
      Array.from({ length: count }, (_, i) => ({
        x: Math.random() * width,
        delay: Math.random() * 350,
        color: palette[i % palette.length],
        size: 7 + Math.random() * 8,
        spin: (Math.random() - 0.5) * 720,
        drift: (Math.random() - 0.5) * 120,
        round: Math.random() < 0.3,
      })),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [count, width],
  );
  const progress = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(progress, { toValue: 1, duration: 2600, easing: Easing.out(Easing.quad), useNativeDriver: true }).start();
  }, [progress]);
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      {particles.map((p, i) => {
        const translateY = progress.interpolate({ inputRange: [0, 1], outputRange: [-40, height * (0.75 + (i % 5) * 0.06)] });
        const translateX = progress.interpolate({ inputRange: [0, 1], outputRange: [0, p.drift] });
        const rotate = progress.interpolate({ inputRange: [0, 1], outputRange: ['0deg', `${p.spin}deg`] });
        const opacity = progress.interpolate({ inputRange: [0, 0.8, 1], outputRange: [1, 1, 0] });
        return (
          <Animated.View
            key={i}
            style={{
              position: 'absolute',
              left: p.x,
              top: 0,
              width: p.size,
              height: p.round ? p.size : p.size * 0.45,
              borderRadius: p.round ? p.size / 2 : 2,
              backgroundColor: p.color,
              opacity,
              transform: [{ translateY }, { translateX }, { rotate }],
            }}
          />
        );
      })}
    </View>
  );
}
