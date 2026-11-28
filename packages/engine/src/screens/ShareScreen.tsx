import React, { useMemo, useRef, useState } from 'react';
import { ScrollView, View, useWindowDimensions, type NativeScrollEvent, type NativeSyntheticEvent } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useApp } from '../AppContext';
import { haptic } from '../audio/audio';
import { Header } from '../components/Header';
import { Button, Txt } from '../components/primitives';
import { firstPerson, useMotivation, usePhraseOfTheDay, useStreakView } from '../hooks';
import type { RootScreenProps, ShareKind } from '../navigation/types';
import { shareCard, shareText } from '../share/shareActions';
import { CARD_H, CARD_W, InviteCard, LessonCard, PhraseCard, StreakCard, WinCard } from '../share/cards';
import { useProgress } from '../state/store';

type CardKind = ShareKind;

interface CardDef {
  key: CardKind;
  label: string;
  node: React.ReactNode;
  message: string;
}

export function ShareScreen({ route }: RootScreenProps<'Share'>) {
  const { config, theme: t, index } = useApp();
  const params = route.params ?? {};
  const { width } = useWindowDimensions();
  const pageW = Math.min(width, 560);
  const streak = useStreakView();
  const motivation = useMotivation();
  const potd = usePhraseOfTheDay();
  const wins = useProgress((s) => s.wins);
  const recordShare = useProgress((s) => s.recordShare);
  const refs = useRef<Record<string, unknown>>({});
  const [page, setPage] = useState(0);
  const lang = config.course.language;
  const link = config.links.appStoreUrl ? ` ${config.links.appStoreUrl}` : '';

  const cards = useMemo<CardDef[]>(() => {
    const list: CardDef[] = [];
    const line = motivation ? `Learning ${lang} ${motivation.shareLine}` : `Learning ${lang} a little every day`;
    const lessonRef = params.lessonId ? index.lessons[params.lessonId] : undefined;
    const lastWin = wins[0];
    const phraseItem = params.itemId ? index.items[params.itemId] : undefined;
    const phrase = params.text
      ? { text: params.text, meaning: params.meaning ?? '', roman: phraseItem?.roman }
      : potd
        ? { text: potd.text, meaning: potd.meaning, roman: potd.roman }
        : null;

    if (params.kind === 'win' && lastWin) {
      const it = index.items[lastWin.itemId];
      const person = motivation ? firstPerson(motivation.person) : 'someone I love';
      list.push({
        key: 'win',
        label: 'Win',
        node: <WinCard text={lastWin.text} phrase={it?.text ?? ''} emoji={lastWin.emoji} person={person} />,
        message: `Today I said “${it?.text ?? ''}” to ${person} in ${lang}! ${lastWin.emoji} Learning with ${config.appName}.${link}`,
      });
    }
    if (lessonRef) {
      const items = lessonRef.lesson.items;
      list.push({
        key: 'lesson',
        label: 'I can now',
        node: <LessonCard goal={lessonRef.lesson.goal} items={items} />,
        message: `I can now ${lessonRef.lesson.goal} in ${lang}! 🎉 Learning with ${config.appName}.${link}`,
      });
    }
    if (phrase) {
      list.push({
        key: 'phrase',
        label: 'Phrase',
        node: <PhraseCard text={phrase.text} roman={phrase.roman} meaning={phrase.meaning} />,
        message: `Guess what “${phrase.text}” means? 🤔 I’m learning ${lang} with ${config.appName}.${link}`,
      });
    }
    if (streak.current > 0) {
      list.push({
        key: 'streak',
        label: 'Streak',
        node: <StreakCard streak={streak.current} line={line} />,
        message: `🔥 ${streak.current}-day streak! ${line}. Learning with ${config.appName}.${link}`,
      });
    }
    list.push({
      key: 'invite',
      label: 'Invite',
      node: <InviteCard />,
      message: `I’m learning ${lang} with ${config.appName}: 3 minutes a day, free, no ads. Learn with me!${link}`,
    });
    // Requested kind first.
    const want = params.kind;
    if (want) {
      const i = list.findIndex((c) => c.key === want);
      if (i > 0) list.unshift(...list.splice(i, 1));
    }
    return list;
  }, [params, index, wins, motivation, potd, streak.current, config, lang, link]);

  const current = cards[Math.min(page, cards.length - 1)];

  const onScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const p = Math.round(e.nativeEvent.contentOffset.x / pageW);
    if (p !== page) {
      setPage(p);
      haptic('tap');
    }
  };

  const doShare = async (asImage: boolean) => {
    if (!current) return;
    const ok = asImage ? await shareCard(refs.current[current.key], current.message) : await shareText(current.message);
    if (ok) recordShare();
  };

  return (
    <SafeAreaView edges={['top', 'bottom', 'left', 'right']} style={{ flex: 1, backgroundColor: t.colors.background }}>
      <View style={{ flex: 1, width: '100%', maxWidth: 560, alignSelf: 'center' }}>
        <Header title="Share" close />
        <Txt muted center style={{ paddingHorizontal: 24 }}>
          Swipe to pick a card. Friends who see it can learn too.
        </Txt>
        <ScrollView horizontal pagingEnabled showsHorizontalScrollIndicator={false} onScroll={onScroll} scrollEventThrottle={32} style={{ flexGrow: 0, marginTop: 16 }}>
          {cards.map((c) => (
            <View key={c.key} style={{ width: pageW, alignItems: 'center', paddingVertical: 8 }}>
              <View
                ref={(r) => {
                  refs.current[c.key] = r;
                }}
                collapsable={false}
                style={{ width: CARD_W, height: CARD_H, borderRadius: 28, shadowColor: '#000', shadowOpacity: 0.18, shadowRadius: 16, shadowOffset: { width: 0, height: 8 }, elevation: 6 }}
              >
                {c.node}
              </View>
            </View>
          ))}
        </ScrollView>
        <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 8, marginTop: 10 }}>
          {cards.map((c, i) => (
            <View key={c.key} style={{ width: i === page ? 22 : 8, height: 8, borderRadius: 4, backgroundColor: i === page ? t.colors.primary : t.colors.border }} />
          ))}
        </View>
        <Txt variant="caption" muted center style={{ marginTop: 6 }}>
          {current?.label}
        </Txt>
        <View style={{ flex: 1 }} />
        <View style={{ padding: 20, gap: 6 }}>
          <Button title="Share" icon="share-social" onPress={() => doShare(true)} testID="share-image" />
          <Button title="Share as text" variant="ghost" small onPress={() => doShare(false)} />
        </View>
      </View>
    </SafeAreaView>
  );
}
