import React, { useState } from 'react';
import { Image, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { Button, Card, Chip, PopIn, TipBox, Txt, haptic, sfx, useApp, useProgress, withAlpha, type PracticeToolProps } from '@langapps/engine';

import { FingerspellStrip, LetterFlash } from '../sign/Fingerspelling';
import { ALPHABET, LETTER_IMAGES, LETTER_TIPS, lettersOf } from '../sign/letters';
import { ToolHeader } from './ToolHeader';

function Chart() {
  const { theme: t } = useApp();
  const [letter, setLetter] = useState<string>('A');
  return (
    <View style={{ gap: 14 }}>
      <PopIn key={letter}>
        <Card style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
          <View style={{ width: 110, height: 130, borderRadius: 16, backgroundColor: '#FFFFFF', borderWidth: 2, borderColor: t.colors.border, alignItems: 'center', justifyContent: 'center' }}>
            <Image source={LETTER_IMAGES[letter]} style={{ width: 94, height: 112 }} resizeMode="contain" accessibilityLabel={`Handshape for the letter ${letter}`} />
          </View>
          <View style={{ flex: 1, gap: 4 }}>
            <Text style={{ fontFamily: t.fonts.heavy, fontSize: 40, color: t.colors.primary }}>{letter}</Text>
            <Txt variant="small">{LETTER_TIPS[letter]}</Txt>
          </View>
        </Card>
      </PopIn>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, justifyContent: 'center' }}>
        {ALPHABET.map((L) => {
          const on = L === letter;
          return (
            <Pressable
              key={L}
              accessibilityRole="button"
              accessibilityLabel={`Letter ${L}`}
              onPress={() => {
                haptic('tap');
                setLetter(L);
              }}
              style={({ pressed }) => ({
                width: 72,
                alignItems: 'center',
                paddingVertical: 6,
                borderRadius: 14,
                borderWidth: 2,
                borderBottomWidth: pressed ? 2 : 4,
                borderColor: on ? t.colors.primary : t.colors.border,
                backgroundColor: on ? withAlpha(t.colors.primary, 0.08) : t.colors.surface,
                transform: [{ translateY: pressed ? 2 : 0 }],
              })}
            >
              <Image source={LETTER_IMAGES[L]} style={{ width: 46, height: 52 }} resizeMode="contain" />
              <Text style={{ fontFamily: t.fonts.heavy, fontSize: 14, color: t.colors.text }}>{L}</Text>
            </Pressable>
          );
        })}
      </View>
      <Txt variant="small" muted center>
        Most drawings show a right hand as someone facing you sees it. Left-handed? Use your left hand and mirror it.
      </Txt>
    </View>
  );
}

function NameSpeller({ onSpelled }: { onSpelled: () => void }) {
  const { theme: t } = useApp();
  const profileName = useProgress((s) => s.profile.name);
  const [name, setName] = useState(profileName ?? '');
  const [playKey, setPlayKey] = useState(0);
  const [lit, setLit] = useState<number | undefined>(undefined);
  const letters = lettersOf(name);
  return (
    <View style={{ gap: 14 }}>
      <TextInput
        value={name}
        onChangeText={(v) => setName(v.replace(/[^A-Za-z \-']/g, '').slice(0, 24))}
        placeholder="Type your name"
        placeholderTextColor={t.colors.textMuted}
        autoCapitalize="characters"
        autoCorrect={false}
        accessibilityLabel="Name to fingerspell"
        style={{
          fontFamily: t.fonts.bold,
          fontSize: 22,
          letterSpacing: 2,
          color: t.colors.text,
          backgroundColor: t.colors.surface,
          borderWidth: 2,
          borderColor: t.colors.border,
          borderRadius: 16,
          paddingHorizontal: 16,
          paddingVertical: 12,
          textAlign: 'center',
        }}
      />
      {letters.length ? (
        <>
          {playKey ? (
            <View style={{ alignItems: 'center' }}>
              <LetterFlash
                word={name}
                ms={900}
                size={160}
                playKey={playKey}
                onLetter={setLit}
                onDone={() => {
                  setLit(undefined);
                  setPlayKey(0);
                }}
              />
            </View>
          ) : null}
          <FingerspellStrip word={name.toUpperCase()} size={letters.length > 8 ? 38 : 48} captions highlight={lit} />
          <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 8 }}>
            <Chip label="Watch it flow" emoji="▶️" onPress={() => setPlayKey((k) => k + 1)} />
          </View>
          <TipBox text="Keep your hand beside your shoulder, palm facing out, at a steady pace. For a double letter, slide or bounce your hand slightly." />
          <Button
            title="I spelled it"
            icon="checkmark-circle"
            variant="success"
            onPress={() => {
              sfx('correct');
              haptic('success');
              onSpelled();
            }}
          />
        </>
      ) : (
        <Txt muted center>
          Type any name to see it in the manual alphabet. Until a Deaf person gives you a name sign, this is how you’ll share your name.
        </Txt>
      )}
    </View>
  );
}

/** Practice tool: the full manual alphabet, plus any name spelled out letter by letter. */
export function AlphabetTool({ onClose, onFinish }: PracticeToolProps) {
  const { theme: t } = useApp();
  const [tab, setTab] = useState<'chart' | 'name'>('chart');
  const [spelledCount, setSpelledCount] = useState(0);
  return (
    <View style={{ flex: 1 }}>
      <ToolHeader title="Alphabet and your name" onClose={onClose} />
      <View style={{ flexDirection: 'row', gap: 8, paddingHorizontal: 16, paddingTop: 4 }}>
        <Chip
          label="ABC chart"
          emoji="🔤"
          onPress={() => setTab('chart')}
          bg={tab === 'chart' ? t.colors.primary : t.colors.surfaceAlt}
          color={tab === 'chart' ? t.colors.onPrimary : t.colors.text}
        />
        <Chip
          label="Spell a name"
          emoji="🙋"
          onPress={() => setTab('name')}
          bg={tab === 'name' ? t.colors.primary : t.colors.surfaceAlt}
          color={tab === 'name' ? t.colors.onPrimary : t.colors.text}
        />
      </View>
      <ScrollView contentContainerStyle={{ padding: 16, gap: 14, paddingBottom: 40 }} keyboardShouldPersistTaps="handled">
        {tab === 'chart' ? <Chart /> : <NameSpeller onSpelled={() => setSpelledCount((n) => n + 1)} />}
        {spelledCount > 0 ? (
          <Button title="Done (+5 XP)" icon="star" onPress={() => onFinish(5)} testID="alphabet-finish" />
        ) : tab === 'chart' ? (
          <Button title="Spell a name next" variant="secondary" onPress={() => setTab('name')} />
        ) : null}
      </ScrollView>
    </View>
  );
}
