import React, { useEffect, useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import { useApp } from '../AppContext';
import { canSpeak, haptic, speak } from '../audio/audio';
import { FadeUp } from '../components/feedback';
import { SpeakerButton } from '../components/learning';
import { Card, Txt } from '../components/primitives';
import { useProgress } from '../state/store';
import type { DialogueExercise, DialogueLine, FillExercise } from '../types';
import { shade, withAlpha } from '../theme/theme';
import type { ExerciseViewProps, StepStatus } from './types';

function Blank({ value, status, rtl }: { value: string | null; status: StepStatus; rtl: boolean }) {
  const { theme: t } = useApp();
  const color = status === 'correct' ? t.colors.success : status === 'wrong' ? t.colors.danger : t.colors.secondary;
  return (
    <Text
      style={{
        fontFamily: t.fonts.heavy,
        color: value ? shade(color, -0.2) : 'transparent',
        backgroundColor: withAlpha(color, value ? 0.16 : 0.1),
        borderRadius: 8,
        writingDirection: rtl ? 'rtl' : 'ltr',
      }}
    >
      {value ? ` ${value} ` : ' ______ '}
    </Text>
  );
}

function OptionChips({
  options,
  romans,
  selected,
  answer,
  status,
  onPick,
  target,
}: {
  options: string[];
  romans?: string[];
  selected: number | null;
  answer: number;
  status: StepStatus;
  onPick: (i: number) => void;
  target: boolean;
}) {
  const { theme: t, config } = useApp();
  const romanOn = useProgress((s) => s.settings.romanization);
  const showRoman = !!romans && romanOn && !!config.course.hasRomanization;
  const rtl = target && !!config.course.rtl;
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10, justifyContent: 'center' }}>
      {options.map((o, i) => {
        const st = status === 'answering' ? (selected === i ? 'sel' : 'idle') : i === answer ? 'ok' : i === selected ? 'bad' : 'off';
        const border = st === 'sel' ? t.colors.secondary : st === 'ok' ? t.colors.success : st === 'bad' ? t.colors.danger : t.colors.border;
        const bg = st === 'sel' ? withAlpha(t.colors.secondary, 0.12) : st === 'ok' ? t.colors.successBg : st === 'bad' ? t.colors.dangerBg : t.colors.surface;
        return (
          <Pressable
            key={i}
            testID={`chip-${i}`}
            accessibilityRole="button"
            accessibilityLabel={o}
            disabled={status !== 'answering'}
            onPress={() => {
              haptic('tap');
              onPick(i);
            }}
            style={({ pressed }) => ({
              minHeight: 50,
              paddingHorizontal: 16,
              paddingVertical: 10,
              justifyContent: 'center',
              borderRadius: 14,
              borderWidth: 2,
              borderBottomWidth: pressed ? 2 : 4,
              transform: [{ translateY: pressed ? 2 : 0 }],
              borderColor: border,
              backgroundColor: bg,
              opacity: st === 'off' ? 0.5 : 1,
            })}
          >
            <Text style={{ fontFamily: t.fonts.bold, fontSize: 18, color: t.colors.text, writingDirection: rtl ? 'rtl' : 'ltr', textAlign: 'center' }}>{o}</Text>
            {showRoman && romans?.[i] ? (
              <Text style={{ fontFamily: t.fonts.medium, fontSize: 13, color: t.colors.textMuted, textAlign: 'center' }}>{romans[i]}</Text>
            ) : null}
          </Pressable>
        );
      })}
    </View>
  );
}

function useOptionRomans(options: string[], explicit?: string[]): string[] | undefined {
  const { index } = useApp();
  if (explicit) return explicit;
  const found = options.map((o) => index.byText[o]?.roman ?? '');
  return found.some(Boolean) ? found : undefined;
}

export function FillView({ exercise: ex, status, setCheck }: ExerciseViewProps<FillExercise>) {
  const { theme: t, config } = useApp();
  const romans = useOptionRomans(ex.options, ex.optionsRoman);
  const [sel, setSel] = useState<number | null>(null);
  const rtl = !!config.course.rtl;
  useEffect(() => {
    setCheck(
      sel === null
        ? null
        : () => {
            const ok = sel === ex.answer;
            if (ok && ex.say && canSpeak(ex.say)) speak(ex.say);
            return { correct: ok, answer: `${ex.before}${ex.options[ex.answer]}${ex.after}`.trim() };
          },
    );
  }, [sel, ex, setCheck]);
  return (
    <View style={{ gap: 20 }}>
      <Txt variant="h1">{ex.prompt}</Txt>
      <Card style={{ paddingVertical: 22, gap: 10 }}>
        <Text
          style={{
            fontFamily: t.fonts.bold,
            fontSize: 24,
            lineHeight: rtl ? 42 : 36,
            color: t.colors.text,
            textAlign: rtl ? 'right' : 'left',
            writingDirection: rtl ? 'rtl' : 'ltr',
          }}
        >
          {ex.before}
          <Blank value={sel === null ? null : ex.options[sel]} status={status} rtl={rtl} />
          {ex.after}
        </Text>
        {ex.translation ? (
          <Txt variant="small" muted>
            {ex.translation}
          </Txt>
        ) : null}
      </Card>
      <OptionChips options={ex.options} romans={romans} selected={sel} answer={ex.answer} status={status} onPick={setSel} target />
    </View>
  );
}

function Bubble({ line, fill, status }: { line: DialogueLine; fill: string | null; status: StepStatus }) {
  const { theme: t, config } = useApp();
  const romanOn = useProgress((s) => s.settings.romanization);
  const mine = line.speaker === 'you';
  const rtl = !!config.course.rtl;
  const bg = mine ? withAlpha(t.colors.primary, 0.12) : t.colors.surface;
  const parts = line.blank ? line.text.split('___') : [line.text];
  const sayText = line.blank && fill ? parts.join(fill) : line.blank ? null : line.text;
  return (
    <View style={{ flexDirection: mine ? 'row-reverse' : 'row', alignItems: 'flex-end', gap: 8 }}>
      <View
        style={{
          width: 40,
          height: 40,
          borderRadius: 20,
          backgroundColor: mine ? withAlpha(t.colors.primary, 0.18) : withAlpha(t.colors.secondary, 0.18),
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Text style={{ fontSize: 22 }}>{line.avatar ?? (mine ? '🙂' : '🧑')}</Text>
      </View>
      <View style={{ maxWidth: '78%', gap: 2 }}>
        {line.name ? (
          <Txt variant="caption" muted style={{ textAlign: mine ? 'right' : 'left' }}>
            {line.name}
          </Txt>
        ) : null}
        <View
          style={{
            backgroundColor: bg,
            borderWidth: 2,
            borderColor: mine ? withAlpha(t.colors.primary, 0.35) : t.colors.border,
            borderRadius: 18,
            borderBottomLeftRadius: mine ? 18 : 6,
            borderBottomRightRadius: mine ? 6 : 18,
            paddingVertical: 10,
            paddingHorizontal: 14,
            gap: 4,
          }}
        >
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <Text
              style={{
                flexShrink: 1,
                fontFamily: t.fonts.bold,
                fontSize: 19,
                lineHeight: rtl ? 34 : 27,
                color: t.colors.text,
                writingDirection: rtl ? 'rtl' : 'ltr',
                textAlign: rtl ? 'right' : 'left',
              }}
            >
              {line.blank ? (
                <>
                  {parts[0]}
                  <Blank value={fill} status={status} rtl={rtl} />
                  {parts[1] ?? ''}
                </>
              ) : (
                line.text
              )}
            </Text>
            {sayText && canSpeak(sayText) ? <SpeakerButton text={sayText} size="sm" color={mine ? t.colors.primary : undefined} /> : null}
          </View>
          {line.roman && romanOn && config.course.hasRomanization && !line.blank ? (
            <Txt variant="small" muted>
              {line.roman}
            </Txt>
          ) : null}
          {line.meaning && (!line.blank || status !== 'answering') ? (
            <Txt variant="small" muted style={{ fontStyle: 'italic' }}>
              {line.meaning}
            </Txt>
          ) : null}
        </View>
      </View>
    </View>
  );
}

export function DialogueView({ exercise: ex, status, setCheck }: ExerciseViewProps<DialogueExercise>) {
  const { theme: t } = useApp();
  const romans = useOptionRomans(ex.options, ex.optionsRoman);
  const [sel, setSel] = useState<number | null>(null);
  useEffect(() => {
    setCheck(
      sel === null
        ? null
        : () => {
            const ok = sel === ex.answer;
            const blankLine = ex.lines.find((l) => l.blank);
            if (ok && blankLine) {
              const full = blankLine.text.split('___').join(ex.options[ex.answer]);
              if (canSpeak(full)) speak(full);
            }
            return { correct: ok, answer: ex.options[ex.answer] };
          },
    );
  }, [sel, ex, setCheck]);
  return (
    <View style={{ gap: 16 }}>
      <Txt variant="h1">Complete the conversation</Txt>
      <View style={{ backgroundColor: withAlpha(t.colors.accent, 0.14), borderRadius: 14, padding: 12, flexDirection: 'row', gap: 8 }}>
        <Text style={{ fontSize: 18 }}>🎬</Text>
        <Txt variant="small" style={{ flex: 1 }}>
          {ex.scene}
        </Txt>
      </View>
      <View style={{ gap: 12 }}>
        {ex.lines.map((l, i) => (
          <FadeUp key={i} delay={i * 140}>
            <Bubble line={l} fill={l.blank && sel !== null ? ex.options[sel] : null} status={status} />
          </FadeUp>
        ))}
      </View>
      <OptionChips options={ex.options} romans={romans} selected={sel} answer={ex.answer} status={status} onPick={setSel} target />
    </View>
  );
}
