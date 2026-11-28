import React, { useEffect, useRef } from 'react';
import { Animated, Easing, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import { useApp } from '../AppContext';
import { canSpeak } from '../audio/audio';
import { ItemTarget, SpeakerButton } from '../components/learning';
import type { Item } from '../types';
import { Button, IconButton } from '../components/primitives';
import { shade } from '../theme/theme';

/** Slides up after Check: cheer or the correct answer, a tip, audio, share and Continue. */
export function FeedbackSheet({
  correct,
  title,
  answer,
  explain,
  say,
  onContinue,
  onShare,
  answerItem,
}: {
  correct: boolean;
  title: string;
  answer?: string;
  /** Show the correct answer as this item's compact card (e.g. an ASL sign card). */
  answerItem?: Item;
  explain?: string;
  say?: string | null;
  onContinue: () => void;
  onShare?: () => void;
}) {
  const { theme: t, config } = useApp();
  const insets = useSafeAreaInsets();
  const y = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    Animated.timing(y, { toValue: 0, duration: 260, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start();
  }, [y]);
  const fg = correct ? shade(t.colors.success, -0.38) : shade(t.colors.danger, -0.32);
  const bg = correct ? t.colors.successBg : t.colors.dangerBg;
  const rtl = !!config.course.rtl;
  return (
    <Animated.View
      accessibilityLiveRegion="polite"
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: bg,
        paddingHorizontal: 20,
        paddingTop: 18,
        paddingBottom: Math.max(insets.bottom, 16) + 4,
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
        gap: 10,
        transform: [{ translateY: y.interpolate({ inputRange: [0, 1], outputRange: [0, 320] }) }],
      }}
    >
      <View style={{ width: '100%', maxWidth: 520, alignSelf: 'center', gap: 10 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <View style={{ width: 34, height: 34, borderRadius: 17, backgroundColor: correct ? t.colors.success : t.colors.danger, alignItems: 'center', justifyContent: 'center' }}>
            <Ionicons name={correct ? 'checkmark' : 'close'} size={22} color="#FFFFFF" />
          </View>
          <Text style={{ flex: 1, fontFamily: t.fonts.heavy, fontSize: 22, color: fg }}>{title}</Text>
          {say && canSpeak(say) ? <SpeakerButton text={say} size="sm" color={correct ? t.colors.success : t.colors.danger} /> : null}
          {onShare ? <IconButton name="share-outline" label="Share this phrase" color={fg} size={22} onPress={onShare} /> : null}
        </View>
        {!correct && (answer || answerItem) ? (
          <View style={{ gap: 4 }}>
            <Text style={{ fontFamily: t.fonts.bold, fontSize: 14, color: fg, opacity: 0.85 }}>Correct answer:</Text>
            {answerItem && config.renderTarget ? (
              <View style={{ backgroundColor: t.colors.surface, borderRadius: 14, padding: 10 }}>
                <ItemTarget item={answerItem} variant="compact" context="feedback" />
              </View>
            ) : (
              <Text style={{ fontFamily: t.fonts.heavy, fontSize: 19, color: fg, writingDirection: rtl ? 'rtl' : 'ltr', textAlign: rtl ? 'right' : 'left' }}>{answer}</Text>
            )}
          </View>
        ) : null}
        {explain ? <Text style={{ fontFamily: t.fonts.medium, fontSize: 15, lineHeight: 21, color: fg }}>{explain}</Text> : null}
        <Button title="Continue" variant={correct ? 'success' : 'danger'} onPress={onContinue} testID="feedback-continue" />
      </View>
    </Animated.View>
  );
}
