import React from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  View,
  type PressableProps,
  type StyleProp,
  type TextProps,
  type TextStyle,
  type ViewStyle,
} from 'react-native';
import { SafeAreaView, type Edge } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import { useTheme } from '../AppContext';
import { haptic, sfx } from '../audio/audio';
import { readableOn, shade, withAlpha } from '../theme/theme';

export type IconName = React.ComponentProps<typeof Ionicons>['name'];

// ---------------------------------------------------------------------------
// Text
// ---------------------------------------------------------------------------

type Variant = 'display' | 'title' | 'h1' | 'h2' | 'h3' | 'body' | 'bodyBold' | 'small' | 'caption' | 'label';

const SIZES: Record<Variant, { size: number; line: number; weight: 'regular' | 'medium' | 'bold' | 'heavy' }> = {
  display: { size: 40, line: 46, weight: 'heavy' },
  title: { size: 30, line: 36, weight: 'heavy' },
  h1: { size: 24, line: 30, weight: 'heavy' },
  h2: { size: 20, line: 26, weight: 'bold' },
  h3: { size: 17, line: 23, weight: 'bold' },
  body: { size: 16, line: 23, weight: 'medium' },
  bodyBold: { size: 16, line: 23, weight: 'bold' },
  small: { size: 14, line: 20, weight: 'medium' },
  caption: { size: 12, line: 16, weight: 'bold' },
  label: { size: 12, line: 16, weight: 'heavy' },
};

export interface TxtProps extends TextProps {
  variant?: Variant;
  color?: string;
  center?: boolean;
  muted?: boolean;
}

export function Txt({ variant = 'body', color, center, muted, style, ...rest }: TxtProps) {
  const t = useTheme();
  const v = SIZES[variant];
  const base: TextStyle = {
    fontFamily: t.fonts[v.weight],
    fontSize: v.size,
    lineHeight: v.line,
    color: color ?? (muted ? t.colors.textMuted : t.colors.text),
    textAlign: center ? 'center' : undefined,
    letterSpacing: variant === 'label' ? 1 : undefined,
    textTransform: variant === 'label' ? 'uppercase' : undefined,
  };
  return <Text {...rest} style={[base, style]} />;
}

// ---------------------------------------------------------------------------
// Layout
// ---------------------------------------------------------------------------

export function Screen({
  children,
  edges = ['top', 'left', 'right'],
  style,
  bg,
}: {
  children: React.ReactNode;
  edges?: Edge[];
  style?: StyleProp<ViewStyle>;
  bg?: string;
}) {
  const t = useTheme();
  return (
    <SafeAreaView edges={edges} style={{ flex: 1, backgroundColor: bg ?? t.colors.background }}>
      <View style={[styles.column, style]}>{children}</View>
    </SafeAreaView>
  );
}

/** Centers content and caps width on tablets and the web. */
export function Column({ children, style }: { children: React.ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[styles.column, style]}>{children}</View>;
}

export function Row({ children, gap = 8, style, center = true }: { children: React.ReactNode; gap?: number; style?: StyleProp<ViewStyle>; center?: boolean }) {
  return <View style={[{ flexDirection: 'row', alignItems: center ? 'center' : undefined, gap }, style]}>{children}</View>;
}

export function Spacer({ h = 12, w }: { h?: number; w?: number }) {
  return <View style={{ height: w ? undefined : h, width: w }} />;
}

// ---------------------------------------------------------------------------
// Card
// ---------------------------------------------------------------------------

export function Card({
  children,
  style,
  onPress,
  color,
  borderColor,
  lip = 4,
  accessibilityLabel,
}: {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  onPress?: () => void;
  color?: string;
  borderColor?: string;
  lip?: number;
  accessibilityLabel?: string;
}) {
  const t = useTheme();
  const bg = color ?? t.colors.surface;
  const border = borderColor ?? (color ? shade(color, -0.18) : t.colors.border);
  const base: ViewStyle = {
    backgroundColor: bg,
    borderRadius: t.radius,
    borderWidth: 2,
    borderColor: border,
    borderBottomWidth: lip,
    padding: 16,
  };
  if (!onPress) return <View style={[base, style]}>{children}</View>;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      onPress={() => {
        haptic('tap');
        onPress();
      }}
      style={({ pressed }) => [base, pressed && { borderBottomWidth: 2, transform: [{ translateY: lip - 2 }] }, style]}
    >
      {children}
    </Pressable>
  );
}

// ---------------------------------------------------------------------------
// Buttons
// ---------------------------------------------------------------------------

export type ButtonVariant = 'primary' | 'secondary' | 'success' | 'danger' | 'ghost' | 'white';

export interface ButtonProps {
  title: string;
  onPress?: () => void;
  variant?: ButtonVariant;
  disabled?: boolean;
  icon?: IconName;
  color?: string;
  small?: boolean;
  style?: StyleProp<ViewStyle>;
  testID?: string;
  accessibilityHint?: string;
}

export function Button({ title, onPress, variant = 'primary', disabled, icon, color, small, style, testID, accessibilityHint }: ButtonProps) {
  const t = useTheme();
  const c = t.colors;
  const brand = color ?? c.primary;
  const palettes: Record<ButtonVariant, { bg: string; lip: string; fg: string; border?: string }> = {
    primary: { bg: brand, lip: color ? shade(color, -0.28) : c.primaryDark, fg: color ? readableOn(color) : c.onPrimary },
    secondary: { bg: c.surface, lip: c.border, fg: color ?? c.text, border: c.border },
    success: { bg: c.success, lip: shade(c.success, -0.28), fg: readableOn(c.success) },
    danger: { bg: c.danger, lip: shade(c.danger, -0.28), fg: readableOn(c.danger) },
    // Ghost text sits on the page background, so use the darker shade for contrast.
    ghost: { bg: 'transparent', lip: 'transparent', fg: color ?? c.primaryDark },
    white: { bg: '#FFFFFF', lip: 'rgba(0,0,0,0.14)', fg: color ?? c.primaryDark },
  };
  const p = disabled ? { bg: c.surfaceAlt, lip: shade(c.surfaceAlt, -0.12), fg: c.textMuted, border: undefined } : palettes[variant];
  const height = small ? 44 : 56;
  const lip = variant === 'ghost' ? 0 : 4;
  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled}
      onPress={() => {
        haptic('tap');
        if (variant !== 'ghost') sfx('tap');
        onPress?.();
      }}
      style={({ pressed }) => [
        {
          height,
          borderRadius: 16,
          backgroundColor: p.bg,
          borderWidth: p.border ? 2 : 0,
          borderColor: p.border ?? 'transparent',
          borderBottomWidth: pressed ? Math.min(lip, 1) : lip,
          borderBottomColor: p.lip,
          transform: [{ translateY: pressed ? lip - 1 : 0 }],
          alignItems: 'center',
          justifyContent: 'center',
          flexDirection: 'row',
          paddingHorizontal: 20,
          gap: 8,
          opacity: pressed && variant === 'ghost' ? 0.6 : 1,
        },
        style,
      ]}
    >
      {icon ? <Ionicons name={icon} size={small ? 18 : 20} color={p.fg} /> : null}
      <Text style={{ color: p.fg, fontFamily: t.fonts.heavy, fontSize: small ? 15 : 17 }} numberOfLines={1}>
        {title}
      </Text>
    </Pressable>
  );
}

export function IconButton({
  name,
  onPress,
  color,
  size = 26,
  label,
  style,
  bg,
}: {
  name: IconName;
  onPress?: () => void;
  color?: string;
  size?: number;
  label: string;
  style?: StyleProp<ViewStyle>;
  bg?: string;
}) {
  const t = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      hitSlop={10}
      onPress={() => {
        haptic('tap');
        onPress?.();
      }}
      style={({ pressed }) => [
        { width: size + 18, height: size + 18, borderRadius: (size + 18) / 2, alignItems: 'center', justifyContent: 'center', backgroundColor: bg, opacity: pressed ? 0.55 : 1 },
        style,
      ]}
    >
      <Ionicons name={name} size={size} color={color ?? t.colors.textMuted} />
    </Pressable>
  );
}

export function Chip({
  label,
  icon,
  emoji,
  color,
  bg,
  onPress,
  style,
  accessibilityLabel,
}: {
  label: string;
  icon?: IconName;
  emoji?: string;
  color?: string;
  bg?: string;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
}) {
  const t = useTheme();
  const fg = color ?? t.colors.text;
  const content = (
    <>
      {emoji ? <Text style={{ fontSize: 16 }}>{emoji}</Text> : null}
      {icon ? <Ionicons name={icon} size={16} color={fg} /> : null}
      <Text style={{ fontFamily: t.fonts.heavy, fontSize: 15, color: fg }}>{label}</Text>
    </>
  );
  const base: ViewStyle = {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    height: 34,
    borderRadius: 17,
    backgroundColor: bg ?? withAlpha(fg, 0.1),
  };
  if (!onPress) return <View style={[base, style]}>{content}</View>;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      hitSlop={6}
      onPress={() => {
        haptic('tap');
        onPress();
      }}
      style={({ pressed }) => [base, { opacity: pressed ? 0.7 : 1 }, style]}
    >
      {content}
    </Pressable>
  );
}

export function Divider({ style }: { style?: StyleProp<ViewStyle> }) {
  const t = useTheme();
  return <View style={[{ height: 2, backgroundColor: t.colors.border, borderRadius: 1 }, style]} />;
}

/** A Pressable list row for settings-style screens. */
export function ListRow({
  title,
  subtitle,
  icon,
  emoji,
  right,
  onPress,
  danger,
}: {
  title: string;
  subtitle?: string;
  icon?: IconName;
  emoji?: string;
  right?: React.ReactNode;
  onPress?: () => void;
  danger?: boolean;
} & Omit<PressableProps, 'children' | 'style'>) {
  const t = useTheme();
  const color = danger ? t.colors.danger : t.colors.text;
  const inner = (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 14 }}>
      {emoji ? <Text style={{ fontSize: 22, width: 28, textAlign: 'center' }}>{emoji}</Text> : null}
      {icon ? <Ionicons name={icon} size={22} color={danger ? t.colors.danger : t.colors.textMuted} style={{ width: 28, textAlign: 'center' }} /> : null}
      <View style={{ flex: 1 }}>
        <Txt variant="bodyBold" color={color}>
          {title}
        </Txt>
        {subtitle ? (
          <Txt variant="small" muted>
            {subtitle}
          </Txt>
        ) : null}
      </View>
      {right ?? (onPress ? <Ionicons name="chevron-forward" size={20} color={t.colors.textMuted} /> : null)}
    </View>
  );
  if (!onPress) return inner;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={title}
      onPress={() => {
        haptic('tap');
        onPress();
      }}
      style={({ pressed }) => ({ opacity: pressed ? 0.6 : 1 })}
    >
      {inner}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  column: { flex: 1, width: '100%', maxWidth: 560, alignSelf: 'center' },
});
