import React from 'react';
import { Pressable, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { useApp, useTheme } from '../AppContext';
import { canSpeak, haptic, speak } from '../audio/audio';
import { useProgress } from '../state/store';
import type { Item, MascotMood } from '../types';
import { shade, withAlpha } from '../theme/theme';
import { Txt } from './primitives';

/** Big speaker button (and optional slow-speed button). */
export function SpeakerButton({ text, size = 'md', slowToo = false, color }: { text?: string | null; size?: 'sm' | 'md' | 'lg'; slowToo?: boolean; color?: string }) {
  const t = useTheme();
  if (!text || !canSpeak(text)) return null;
  const dim = size === 'lg' ? 88 : size === 'md' ? 52 : 36;
  const icon = size === 'lg' ? 40 : size === 'md' ? 26 : 18;
  const bg = color ?? t.colors.secondary;
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Play audio"
        onPress={() => {
          haptic('tap');
          speak(text);
        }}
        style={({ pressed }) => ({
          width: dim,
          height: dim,
          borderRadius: size === 'lg' ? 26 : 14,
          backgroundColor: bg,
          borderBottomWidth: pressed ? 1 : 4,
          borderBottomColor: shade(bg, -0.28),
          transform: [{ translateY: pressed ? 3 : 0 }],
          alignItems: 'center',
          justifyContent: 'center',
        })}
      >
        <Ionicons name="volume-high" size={icon} color="#FFFFFF" />
      </Pressable>
      {slowToo ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Play audio slowly"
          onPress={() => {
            haptic('tap');
            speak(text, true);
          }}
          style={({ pressed }) => ({
            width: dim * 0.72,
            height: dim * 0.72,
            borderRadius: 14,
            backgroundColor: t.colors.surface,
            borderWidth: 2,
            borderColor: t.colors.border,
            borderBottomWidth: pressed ? 2 : 4,
            transform: [{ translateY: pressed ? 2 : 0 }],
            alignItems: 'center',
            justifyContent: 'center',
          })}
        >
          <Text style={{ fontSize: size === 'lg' ? 26 : 18 }}>🐢</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const TARGET_SIZES = { hero: 40, lg: 30, md: 22, sm: 17 } as const;

/** Target-language text with optional romanization, right-to-left aware. */
export function TargetText({
  text,
  roman,
  size = 'lg',
  color,
  center = true,
  showRoman,
}: {
  text: string;
  roman?: string;
  size?: keyof typeof TARGET_SIZES;
  color?: string;
  center?: boolean;
  showRoman?: boolean;
}) {
  const { theme: t, config } = useApp();
  const romanOn = useProgress((s) => s.settings.romanization);
  const rtl = !!config.course.rtl;
  const fs = TARGET_SIZES[size];
  const displayRoman = roman && (showRoman ?? (romanOn && config.course.hasRomanization));
  return (
    <View style={{ alignItems: center ? 'center' : rtl ? 'flex-end' : 'flex-start' }}>
      <Text
        style={{
          fontFamily: t.fonts.heavy,
          fontSize: fs,
          lineHeight: Math.round(fs * (rtl ? 1.55 : 1.3)),
          color: color ?? t.colors.text,
          textAlign: center ? 'center' : rtl ? 'right' : 'left',
          writingDirection: rtl ? 'rtl' : 'ltr',
        }}
      >
        {text}
      </Text>
      {displayRoman ? (
        <Text
          style={{
            fontFamily: t.fonts.medium,
            fontSize: Math.max(13, Math.round(fs * 0.48)),
            color: color ? withAlpha(color, 0.75) : t.colors.textMuted,
            textAlign: center ? 'center' : 'left',
            marginTop: 2,
          }}
        >
          {roman}
        </Text>
      ) : null}
    </View>
  );
}

/** Renders an item's target side: the app's custom renderer (ASL) or text + romanization. */
export function ItemTarget({
  item,
  variant = 'hero',
  size,
  context,
}: {
  item: Item;
  variant?: 'hero' | 'compact';
  size?: keyof typeof TARGET_SIZES;
  context?: 'intro' | 'question' | 'option' | 'feedback' | 'list';
}) {
  const { config } = useApp();
  if (config.renderTarget) {
    const custom = config.renderTarget(item, variant, context);
    if (custom) return <>{custom}</>;
  }
  return <TargetText text={item.text} roman={item.roman} size={size ?? (variant === 'hero' ? 'hero' : 'md')} />;
}

export type OptionState = 'idle' | 'selected' | 'correct' | 'wrong' | 'disabled';

export function OptionCard({
  children,
  state = 'idle',
  onPress,
  badge,
  style,
  accessibilityLabel,
  testID,
}: {
  children: React.ReactNode;
  state?: OptionState;
  onPress?: () => void;
  badge?: string;
  style?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
  testID?: string;
}) {
  const t = useTheme();
  const c = t.colors;
  const look = {
    idle: { border: c.border, bg: c.surface, fg: c.text },
    selected: { border: c.secondary, bg: withAlpha(c.secondary, 0.12), fg: shade(c.secondary, -0.3) },
    correct: { border: c.success, bg: c.successBg, fg: shade(c.success, -0.35) },
    wrong: { border: c.danger, bg: c.dangerBg, fg: shade(c.danger, -0.3) },
    disabled: { border: c.border, bg: c.surface, fg: c.textMuted },
  }[state];
  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ selected: state === 'selected' }}
      disabled={state === 'disabled' || !onPress}
      onPress={() => {
        haptic('tap');
        onPress?.();
      }}
      style={({ pressed }) => [
        {
          borderWidth: 2,
          borderBottomWidth: pressed ? 2 : 4,
          transform: [{ translateY: pressed ? 2 : 0 }],
          borderColor: look.border,
          backgroundColor: look.bg,
          borderRadius: 16,
          paddingVertical: 14,
          paddingHorizontal: 16,
          flexDirection: 'row',
          alignItems: 'center',
          gap: 12,
          opacity: state === 'disabled' ? 0.55 : 1,
        },
        style,
      ]}
    >
      {badge ? (
        <View
          style={{
            width: 28,
            height: 28,
            borderRadius: 8,
            borderWidth: 2,
            borderColor: look.border,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Text style={{ fontFamily: t.fonts.heavy, color: look.fg, fontSize: 13 }}>{badge}</Text>
        </View>
      ) : null}
      <View style={{ flex: 1 }}>{children}</View>
    </Pressable>
  );
}

/** Word tile for sentence building. */
export function Tile({
  label,
  onPress,
  used,
  target = true,
  state = 'idle',
  testID,
}: {
  label: string;
  onPress?: () => void;
  used?: boolean;
  target?: boolean;
  state?: 'idle' | 'correct' | 'wrong';
  testID?: string;
}) {
  const { theme: t, config } = useApp();
  const rtl = target && !!config.course.rtl;
  if (used) {
    return (
      <View style={{ borderRadius: 12, backgroundColor: t.colors.surfaceAlt, paddingVertical: 10, paddingHorizontal: 14, minHeight: 48, justifyContent: 'center' }}>
        <Text style={{ fontFamily: t.fonts.bold, fontSize: 18, color: 'transparent' }}>{label}</Text>
      </View>
    );
  }
  const border = state === 'correct' ? t.colors.success : state === 'wrong' ? t.colors.danger : t.colors.border;
  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={() => {
        haptic('tap');
        onPress?.();
      }}
      style={({ pressed }) => ({
        borderRadius: 12,
        backgroundColor: t.colors.surface,
        borderWidth: 2,
        borderColor: border,
        borderBottomWidth: pressed ? 2 : 4,
        transform: [{ translateY: pressed ? 2 : 0 }],
        paddingVertical: 8,
        paddingHorizontal: 14,
        minHeight: 48,
        justifyContent: 'center',
      })}
    >
      <Text style={{ fontFamily: t.fonts.bold, fontSize: 18, color: t.colors.text, writingDirection: rtl ? 'rtl' : 'ltr' }}>{label}</Text>
    </Pressable>
  );
}

/** Mascot with a speech bubble beside it. */
export function MascotBubble({
  text,
  mood = 'happy',
  size = 84,
  children,
  style,
}: {
  text?: string;
  mood?: MascotMood;
  size?: number;
  children?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  const { theme: t, config } = useApp();
  const Mascot = config.Mascot;
  return (
    <View style={[{ flexDirection: 'row', alignItems: 'center', gap: 6 }, style]}>
      <Mascot mood={mood} size={size} />
      <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center' }}>
        <View
          style={{
            width: 14,
            height: 14,
            backgroundColor: t.colors.surface,
            borderLeftWidth: 2,
            borderBottomWidth: 2,
            borderColor: t.colors.border,
            transform: [{ rotate: '45deg' }],
            marginRight: -8,
            zIndex: 1,
          }}
        />
        <View
          style={{
            flex: 1,
            backgroundColor: t.colors.surface,
            borderWidth: 2,
            borderColor: t.colors.border,
            borderRadius: 16,
            paddingVertical: 12,
            paddingHorizontal: 14,
          }}
        >
          {text ? <Txt variant="h3">{text}</Txt> : null}
          {children}
        </View>
      </View>
    </View>
  );
}

export function RegisterTag({ register }: { register?: Item['register'] }) {
  const t = useTheme();
  if (!register) return null;
  const map = {
    casual: { label: 'Casual', color: t.colors.secondary },
    polite: { label: 'Polite', color: t.colors.success },
    formal: { label: 'Formal', color: t.colors.primary },
    slang: { label: 'Slang', color: t.colors.accent },
  } as const;
  const m = map[register];
  return (
    <View style={{ alignSelf: 'center', paddingHorizontal: 10, paddingVertical: 3, borderRadius: 10, backgroundColor: withAlpha(m.color, 0.14) }}>
      <Text style={{ fontFamily: t.fonts.heavy, fontSize: 12, color: shade(m.color, -0.5), letterSpacing: 0.8 }}>{m.label.toUpperCase()}</Text>
    </View>
  );
}

/** Small "tip" box with a lightbulb. */
export function TipBox({ text, style }: { text: string; style?: StyleProp<ViewStyle> }) {
  const t = useTheme();
  return (
    <View
      style={[
        {
          flexDirection: 'row',
          gap: 10,
          backgroundColor: withAlpha(t.colors.accent, 0.14),
          borderRadius: 14,
          padding: 12,
          alignItems: 'flex-start',
        },
        style,
      ]}
    >
      <Text style={{ fontSize: 18 }}>💡</Text>
      <Txt variant="small" style={{ flex: 1 }}>
        {text}
      </Txt>
    </View>
  );
}
