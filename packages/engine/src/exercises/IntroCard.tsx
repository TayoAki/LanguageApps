import React, { useEffect } from 'react';
import { Text, View } from 'react-native';

import { useApp } from '../AppContext';
import { canSpeak, speak } from '../audio/audio';
import { FadeUp, PopIn } from '../components/feedback';
import { ItemTarget, RegisterTag, SpeakerButton, TargetText, TipBox } from '../components/learning';
import { Card, Txt } from '../components/primitives';
import { sayOf } from '../logic/generator';
import { useProgress } from '../state/store';
import type { Item } from '../types';
import { withAlpha } from '../theme/theme';

/** A new word or phrase: big target text, audio, meaning, picture and tip. */
export function IntroCard({ item, isNew = true }: { item: Item; isNew?: boolean }) {
  const { theme: t, config } = useApp();
  const autoplay = useProgress((s) => s.settings.autoplay);
  const say = sayOf(item);
  useEffect(() => {
    if (autoplay && say && canSpeak(say)) {
      const id = setTimeout(() => speak(say), 250);
      return () => clearTimeout(id);
    }
  }, [say, autoplay]);
  const sign = !config.course.speechLocale && !!item.sign;
  return (
    <View style={{ gap: 16 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <View style={{ backgroundColor: withAlpha(t.colors.accent, 0.18), paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10 }}>
          <Text style={{ fontFamily: t.fonts.heavy, color: t.colors.text, fontSize: 12, letterSpacing: 1 }}>
            {isNew ? (sign ? '✨ NEW SIGN' : '✨ NEW') : '🔁 REVIEW'}
          </Text>
        </View>
      </View>
      <PopIn>
        <Card style={{ alignItems: 'center', paddingVertical: 24, gap: 14 }}>
          {item.emoji && !config.renderTarget ? <Text style={{ fontSize: 64 }}>{item.emoji}</Text> : null}
          <ItemTarget item={item} variant="hero" context="intro" />
          <RegisterTag register={item.register} />
          {say ? <SpeakerButton text={say} size="md" slowToo /> : null}
          {item.variants?.length ? (
            <View style={{ alignSelf: 'stretch', borderTopWidth: 2, borderTopColor: t.colors.border, paddingTop: 12, gap: 8 }}>
              <Txt variant="label" muted center>
                Also heard
              </Txt>
              {item.variants.map((v) => (
                <View key={v.label + v.text} style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, flexWrap: 'wrap' }}>
                  <View style={{ backgroundColor: withAlpha(t.colors.secondary, 0.14), borderRadius: 8, paddingHorizontal: 8, paddingVertical: 2 }}>
                    <Text style={{ fontFamily: t.fonts.heavy, fontSize: 12, color: t.colors.text }}>{v.label}</Text>
                  </View>
                  <TargetText text={v.text} roman={v.roman} size="sm" />
                  {canSpeak(v.say ?? v.text) && config.course.speechLocale ? <SpeakerButton text={v.say ?? v.text} size="sm" /> : null}
                </View>
              ))}
            </View>
          ) : null}
        </Card>
      </PopIn>
      <FadeUp delay={120}>
        <View style={{ alignItems: 'center', gap: 4 }}>
          <Txt variant="label" muted>
            Means
          </Txt>
          <Txt variant="h1" center>
            {item.meaning}
          </Txt>
        </View>
      </FadeUp>
      {item.note ? (
        <FadeUp delay={220}>
          <TipBox text={item.note} />
        </FadeUp>
      ) : null}
    </View>
  );
}
