import React from 'react';
import { Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

import { useApp } from '../AppContext';
import type { Item } from '../types';
import { readableOn, shade, withAlpha } from '../theme/theme';

export const CARD_W = 300;
export const CARD_H = 375;

function Frame({ children, from, to }: { children: React.ReactNode; from?: string; to?: string }) {
  const { config, theme: t } = useApp();
  const c1 = from ?? t.colors.primary;
  const c2 = to ?? shade(c1, -0.3);
  const fg = readableOn(c1);
  const Mascot = config.Mascot;
  return (
    <LinearGradient colors={[c1, c2]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ width: CARD_W, height: CARD_H, borderRadius: 28, padding: 22, overflow: 'hidden' }}>
      <View style={{ position: 'absolute', width: 220, height: 220, borderRadius: 110, backgroundColor: withAlpha('#FFFFFF', 0.08), top: -70, right: -60 }} />
      <View style={{ position: 'absolute', width: 140, height: 140, borderRadius: 70, backgroundColor: withAlpha('#FFFFFF', 0.06), bottom: 40, left: -50 }} />
      <View style={{ flex: 1 }}>{children}</View>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, borderTopWidth: 1.5, borderTopColor: withAlpha(fg, 0.25), paddingTop: 10 }}>
        <View style={{ width: 34, height: 34, borderRadius: 10, backgroundColor: withAlpha('#FFFFFF', 0.9), alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
          <Mascot mood="happy" size={30} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={{ fontFamily: t.fonts.heavy, fontSize: 15, color: fg }}>{config.appName}</Text>
          <Text style={{ fontFamily: t.fonts.bold, fontSize: 11, color: withAlpha(fg, 0.8) }}>Learn {config.course.language} free · 3 min a day</Text>
        </View>
      </View>
    </LinearGradient>
  );
}

function Big({ children, size = 30, color, rtl }: { children: React.ReactNode; size?: number; color: string; rtl?: boolean }) {
  const { theme: t } = useApp();
  return (
    <Text
      style={{ fontFamily: t.fonts.heavy, fontSize: size, lineHeight: Math.round(size * (rtl ? 1.5 : 1.2)), color, writingDirection: rtl ? 'rtl' : 'ltr' }}
      adjustsFontSizeToFit
      numberOfLines={3}
    >
      {children}
    </Text>
  );
}

export function StreakCard({ streak, line }: { streak: number; line: string }) {
  const { theme: t, config } = useApp();
  const fg = readableOn(t.colors.streak);
  const Mascot = config.Mascot;
  return (
    <Frame from={t.colors.streak} to={shade(t.colors.streak, -0.35)}>
      <Text style={{ fontFamily: t.fonts.heavy, fontSize: 13, letterSpacing: 1.5, color: withAlpha(fg, 0.85) }}>I’M ON A</Text>
      <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 6, marginTop: 2 }}>
        <Text style={{ fontFamily: t.fonts.heavy, fontSize: 96, lineHeight: 104, color: fg }}>{streak}</Text>
        <Text style={{ fontSize: 46, marginBottom: 16 }}>🔥</Text>
      </View>
      <Text style={{ fontFamily: t.fonts.heavy, fontSize: 26, color: fg, marginTop: -6 }}>day streak</Text>
      <Text style={{ fontFamily: t.fonts.bold, fontSize: 15, lineHeight: 21, color: withAlpha(fg, 0.92), marginTop: 10, maxWidth: '72%' }}>{line}</Text>
      <View style={{ position: 'absolute', right: -14, bottom: -10 }}>
        <Mascot mood="cheer" size={120} />
      </View>
    </Frame>
  );
}

export function PhraseCard({ text, roman, meaning }: { text: string; roman?: string; meaning: string }) {
  const { theme: t, config } = useApp();
  const fg = readableOn(t.colors.secondary);
  return (
    <Frame from={t.colors.secondary} to={shade(t.colors.secondary, -0.35)}>
      <Text style={{ fontFamily: t.fonts.heavy, fontSize: 17, color: withAlpha(fg, 0.92) }}>Guess what this means? 🤔</Text>
      <View style={{ flex: 1, justifyContent: 'center', gap: 6 }}>
        <Big size={36} color={fg} rtl={config.course.rtl}>
          {text}
        </Big>
        {roman ? <Text style={{ fontFamily: t.fonts.bold, fontSize: 16, color: withAlpha(fg, 0.8) }}>{roman}</Text> : null}
      </View>
      <View style={{ transform: [{ rotate: '180deg' }], alignSelf: 'flex-start', backgroundColor: withAlpha('#000000', 0.15), borderRadius: 10, paddingHorizontal: 10, paddingVertical: 6, marginBottom: 12 }}>
        <Text style={{ fontFamily: t.fonts.bold, fontSize: 13, color: withAlpha(fg, 0.85) }}>Answer: {meaning}</Text>
      </View>
    </Frame>
  );
}

export function LessonCard({ goal, items }: { goal: string; items: Item[] }) {
  const { theme: t, config } = useApp();
  const fg = readableOn(t.colors.primary);
  return (
    <Frame>
      <Text style={{ fontFamily: t.fonts.heavy, fontSize: 13, letterSpacing: 1.5, color: withAlpha(fg, 0.85) }}>I CAN NOW</Text>
      <Big size={27} color={fg}>
        {goal} 🎉
      </Big>
      <View style={{ gap: 8, marginTop: 14 }}>
        {items.slice(0, 3).map((it) => (
          <View key={it.id} style={{ backgroundColor: withAlpha('#FFFFFF', 0.16), borderRadius: 14, paddingHorizontal: 12, paddingVertical: 8 }}>
            <Text numberOfLines={1} style={{ fontFamily: t.fonts.heavy, fontSize: 17, color: fg, writingDirection: config.course.rtl ? 'rtl' : 'ltr' }}>
              {it.text}
            </Text>
            <Text numberOfLines={1} style={{ fontFamily: t.fonts.bold, fontSize: 12, color: withAlpha(fg, 0.85) }}>
              {it.meaning}
            </Text>
          </View>
        ))}
      </View>
    </Frame>
  );
}

export function WinCard({ text, phrase, emoji, person }: { text: string; phrase: string; emoji: string; person: string }) {
  const { theme: t, config } = useApp();
  const color = t.colors.accent;
  const fg = readableOn(color);
  const Mascot = config.Mascot;
  return (
    <Frame from={color} to={shade(color, -0.32)}>
      <Text style={{ fontFamily: t.fonts.heavy, fontSize: 13, letterSpacing: 1.5, color: withAlpha(fg, 0.85) }}>REAL-LIFE WIN</Text>
      <Text style={{ fontFamily: t.fonts.bold, fontSize: 16, color: fg, marginTop: 8 }}>Today I said</Text>
      <Big size={30} color={fg} rtl={config.course.rtl}>
        “{phrase}”
      </Big>
      <Text style={{ fontFamily: t.fonts.bold, fontSize: 16, color: fg, marginTop: 4 }}>to {person}.</Text>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 14, maxWidth: '68%' }}>
        <Text style={{ fontSize: 30 }}>{emoji}</Text>
        <Text style={{ fontFamily: t.fonts.heavy, fontSize: 15, lineHeight: 20, color: fg, flexShrink: 1 }}>{text}</Text>
      </View>
      <View style={{ position: 'absolute', right: -14, bottom: -12 }}>
        <Mascot mood="cheer" size={110} />
      </View>
    </Frame>
  );
}

export function InviteCard() {
  const { theme: t, config } = useApp();
  const fg = readableOn(t.colors.primary);
  const Mascot = config.Mascot;
  return (
    <Frame>
      <Big size={30} color={fg}>
        Learn {config.course.language} with me!
      </Big>
      <View style={{ gap: 6, marginTop: 12 }}>
        {['3 minutes a day', 'Real phrases for real people', 'Free · no ads · no account'].map((s) => (
          <Text key={s} style={{ fontFamily: t.fonts.bold, fontSize: 15, color: withAlpha(fg, 0.92) }}>
            ✓ {s}
          </Text>
        ))}
      </View>
      <View style={{ position: 'absolute', right: -8, bottom: -8 }}>
        <Mascot mood="wave" size={130} />
      </View>
    </Frame>
  );
}
