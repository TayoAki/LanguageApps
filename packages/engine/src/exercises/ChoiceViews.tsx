import React, { useEffect, useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import { useApp } from '../AppContext';
import { canSpeak, haptic, speak } from '../audio/audio';
import { PopIn } from '../components/feedback';
import { ItemTarget, OptionCard, SpeakerButton, TargetText, type OptionState } from '../components/learning';
import { Card, Txt } from '../components/primitives';
import { useProgress } from '../state/store';
import type { ChoiceExercise, ListenExercise, PictureExercise } from '../types';
import { withAlpha } from '../theme/theme';
import type { ExerciseViewProps, StepStatus } from './types';

function optionState(i: number, selected: number | null, answer: number, status: StepStatus): OptionState {
  if (status === 'answering') return selected === i ? 'selected' : 'idle';
  if (i === answer) return 'correct';
  if (i === selected) return 'wrong';
  return 'disabled';
}

function useAutoplay(text?: string | null) {
  const autoplay = useProgress((s) => s.settings.autoplay);
  useEffect(() => {
    if (autoplay && text && canSpeak(text)) {
      const id = setTimeout(() => speak(text), 250);
      return () => clearTimeout(id);
    }
  }, [text, autoplay]);
}

export function ChoiceView({ exercise: ex, status, setCheck }: ExerciseViewProps<ChoiceExercise>) {
  const { index, config } = useApp();
  const [sel, setSel] = useState<number | null>(null);
  useAutoplay(ex.questionIsTarget ? ex.say : null);
  useEffect(() => {
    setCheck(sel === null ? null : () => ({ correct: sel === ex.answer, answer: ex.options[ex.answer] }));
  }, [sel, ex, setCheck]);
  const qItem = ex.questionItem ? index.items[ex.questionItem] : undefined;
  const optionItems = ex.optionItems?.map((id) => index.items[id]);
  const customOptions = !!config.renderTarget && !!optionItems && optionItems.every(Boolean);
  return (
    <View style={{ gap: 18 }}>
      <Txt variant="h1">{ex.prompt}</Txt>
      {ex.question ? (
        <PopIn>
          <Card style={{ alignItems: 'center', paddingVertical: 22, gap: 12 }}>
            {qItem ? (
              <ItemTarget item={qItem} variant="hero" size="lg" context="question" />
            ) : ex.questionIsTarget ? (
              <TargetText text={ex.question} roman={ex.questionRoman} size="lg" />
            ) : (
              <Txt variant="title" center>
                {ex.question}
              </Txt>
            )}
            {ex.say ? <SpeakerButton text={ex.say} size="sm" slowToo /> : null}
          </Card>
        </PopIn>
      ) : null}
      <View style={{ gap: 10 }}>
        {ex.options.map((opt, i) => {
          const it = optionItems?.[i];
          return (
            <OptionCard
              key={i}
              testID={`option-${i}`}
              badge={String(i + 1)}
              state={optionState(i, sel, ex.answer, status)}
              accessibilityLabel={opt}
              onPress={
                status === 'answering'
                  ? () => {
                      setSel(i);
                      if (ex.optionsAreTarget && !customOptions && canSpeak(opt)) speak(opt);
                    }
                  : undefined
              }
            >
              {customOptions && it ? (
                <ItemTarget item={it} variant="compact" context="option" />
              ) : ex.optionsAreTarget ? (
                <TargetText text={opt} roman={it?.roman} size="sm" center={false} />
              ) : (
                <Txt variant="bodyBold">{opt}</Txt>
              )}
            </OptionCard>
          );
        })}
      </View>
    </View>
  );
}

export function PictureView({ exercise: ex, status, setCheck }: ExerciseViewProps<PictureExercise>) {
  const { theme: t, index } = useApp();
  const [sel, setSel] = useState<number | null>(null);
  useAutoplay(ex.say);
  useEffect(() => {
    setCheck(sel === null ? null : () => ({ correct: sel === ex.answer, answer: ex.options[ex.answer].label }));
  }, [sel, ex, setCheck]);
  const qItem = ex.questionItem ? index.items[ex.questionItem] : undefined;
  return (
    <View style={{ gap: 18 }}>
      <Txt variant="h1">{ex.prompt}</Txt>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14, justifyContent: 'center' }}>
        {ex.say ? <SpeakerButton text={ex.say} size="sm" /> : null}
        {qItem ? <ItemTarget item={qItem} variant="hero" size="lg" context="question" /> : <TargetText text={ex.question} roman={ex.questionRoman} size="lg" />}
      </View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12, justifyContent: 'space-between' }}>
        {ex.options.map((o, i) => {
          const st = optionState(i, sel, ex.answer, status);
          const border =
            st === 'selected' ? t.colors.secondary : st === 'correct' ? t.colors.success : st === 'wrong' ? t.colors.danger : t.colors.border;
          const bg =
            st === 'selected' ? withAlpha(t.colors.secondary, 0.12) : st === 'correct' ? t.colors.successBg : st === 'wrong' ? t.colors.dangerBg : t.colors.surface;
          return (
            <Pressable
              key={i}
              testID={`picture-${i}`}
              accessibilityRole="button"
              accessibilityLabel={o.label}
              disabled={status !== 'answering'}
              onPress={() => {
                haptic('tap');
                setSel(i);
              }}
              style={({ pressed }) => ({
                width: '48%',
                aspectRatio: 1,
                borderRadius: 18,
                borderWidth: 2,
                borderBottomWidth: pressed ? 2 : 5,
                transform: [{ translateY: pressed ? 3 : 0 }],
                borderColor: border,
                backgroundColor: bg,
                alignItems: 'center',
                justifyContent: 'center',
                gap: 8,
                opacity: st === 'disabled' ? 0.5 : 1,
              })}
            >
              <Text style={{ fontSize: 58 }}>{o.emoji}</Text>
              <Txt variant="bodyBold" center>
                {o.label}
              </Txt>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

export function ListenView({ exercise: ex, status, setCheck }: ExerciseViewProps<ListenExercise>) {
  const [sel, setSel] = useState<number | null>(null);
  useAutoplay(ex.say);
  useEffect(() => {
    setCheck(sel === null ? null : () => ({ correct: sel === ex.answer, answer: ex.options[ex.answer] }));
  }, [sel, ex, setCheck]);
  return (
    <View style={{ gap: 22 }}>
      <Txt variant="h1">{ex.prompt ?? 'Tap what you hear'}</Txt>
      <View style={{ alignItems: 'center', paddingVertical: 8 }}>
        <SpeakerButton text={ex.say} size="lg" slowToo />
      </View>
      <View style={{ gap: 10 }}>
        {ex.options.map((opt, i) => (
          <OptionCard
            key={i}
            testID={`option-${i}`}
            badge={String(i + 1)}
            state={optionState(i, sel, ex.answer, status)}
            accessibilityLabel={opt}
            onPress={status === 'answering' ? () => setSel(i) : undefined}
          >
            <TargetText text={opt} size="sm" center={false} showRoman={false} />
          </OptionCard>
        ))}
      </View>
    </View>
  );
}
