import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { BackHandler, Platform, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useApp } from '../AppContext';
import { courseHasAudio, haptic, sfx, stopSpeaking } from '../audio/audio';
import { ConfirmModal } from '../components/ConfirmModal';
import { PopIn, ProgressBar } from '../components/feedback';
import { Button, IconButton, Txt } from '../components/primitives';
import { FeedbackSheet } from '../exercises/FeedbackSheet';
import { StepView, stepSay, stepShareText } from '../exercises/StepView';
import type { StepStatus } from '../exercises/types';
import { pickLine } from '../hooks';
import { dayKey } from '../logic/dates';
import { buildCheckSteps, buildLessonSteps, buildPracticeSteps, exerciseItems, type GenOptions, type Step } from '../logic/generator';
import { practiceItems } from '../logic/progress';
import type { RootScreenProps } from '../navigation/types';
import { useSession } from '../state/session';
import { useProgress } from '../state/store';
import type { GradeResult, Item } from '../types';
import { withAlpha } from '../theme/theme';

interface Feedback {
  correct: boolean;
  title: string;
  answer?: string;
  answerItem?: Item;
  explain?: string;
  say: string | null;
}

export function LessonScreen({ route, navigation }: RootScreenProps<'Lesson'>) {
  const params = route.params;
  const { config, index, theme: t } = useApp();
  const recordSession = useProgress((s) => s.recordSession);
  const setPlacement = useProgress((s) => s.setPlacement);
  const setLast = useSession((s) => s.setLast);

  const steps = useMemo<Step[]>(() => {
    const gen: GenOptions = {
      audio: courseHasAudio(),
      seed: Math.floor(Math.random() * 1e9),
      targetLabel: config.targetLabel,
      signLanguage: !config.course.speechLocale,
    };
    const units = config.course.units;
    switch (params.mode) {
      case 'lesson': {
        const ref = index.lessons[params.lessonId];
        return ref ? buildLessonSteps(ref.lesson, index, gen) : [];
      }
      case 'practice': {
        const srs = useProgress.getState().srs;
        const ids = practiceItems(srs, dayKey(), 8);
        const learned = Object.keys(srs).map((id) => index.items[id]).filter(Boolean);
        const done = useProgress.getState().completed;
        const sourceLessons = new Set(ids.map((id) => index.itemLesson[id]).filter((lid) => lid && done[lid]));
        const authored = [...sourceLessons].flatMap((lid) => index.lessons[lid]?.lesson.exercises ?? []);
        return buildPracticeSteps(ids.map((id) => index.items[id]).filter(Boolean), learned, index, gen, authored);
      }
      case 'placement':
        return buildCheckSteps(units.slice(0, Math.min(5, units.length)), 0, index, gen, 2);
      case 'jump': {
        const from = Math.max(0, Math.min(useProgress.getState().placementUnit, params.unitIndex - 3));
        const skipped = units.slice(from, params.unitIndex);
        const per = Math.max(2, Math.ceil(8 / Math.max(1, skipped.length)));
        return buildCheckSteps(skipped, from, index, gen, per).slice(0, 10);
      }
    }
  }, [params, config, index]);

  const [queue, setQueue] = useState<Step[]>(steps);
  const [idx, setIdx] = useState(0);
  const [status, setStatus] = useState<StepStatus>('answering');
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [canCheck, setCanCheck] = useState(false);
  const [combo, setCombo] = useState(0);
  const [confirmExit, setConfirmExit] = useState(false);

  const checkFn = useRef<(() => GradeResult) | null>(null);
  const queueRef = useRef(queue);
  const idxRef = useRef(idx);
  const comboRef = useRef(0);
  const finishing = useRef(false);
  const started = useRef(Date.now());
  const tally = useRef({
    graded: 0,
    firstTryCorrect: 0,
    mistakes: 0,
    bestCombo: 0,
    outcomes: {} as Record<string, boolean>,
    introduced: new Set<string>(),
    retriesFixed: 0,
    tagRight: {} as Record<number, number>,
    tagTotal: {} as Record<number, number>,
  });
  queueRef.current = queue;
  idxRef.current = idx;

  const step = queue[idx];
  const isGradedMode = params.mode === 'lesson' || params.mode === 'practice';

  // Android back button asks before leaving.
  useEffect(() => {
    if (Platform.OS !== 'android') return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      setConfirmExit(true);
      return true;
    });
    return () => sub.remove();
  }, []);

  useEffect(() => () => stopSpeaking(), []);

  const setCheck = useCallback((fn: (() => GradeResult) | null) => {
    checkFn.current = fn;
    setCanCheck(!!fn);
  }, []);

  const finish = useCallback(() => {
    if (finishing.current) return;
    finishing.current = true;
    stopSpeaking();
    const T = tally.current;
    const durationSec = Math.round((Date.now() - started.current) / 1000);
    const items = Array.from(new Set([...T.introduced, ...Object.keys(T.outcomes)]));

    if (params.mode === 'placement') {
      const units = config.course.units;
      let open = 0;
      for (let u = 0; u < Math.min(5, units.length); u++) {
        const total = T.tagTotal[u] ?? 0;
        if (total > 0 && (T.tagRight[u] ?? 0) === total) open = u + 1;
        else break;
      }
      open = Math.min(open, units.length - 1);
      setPlacement(open);
      setLast({ mode: 'placement', summary: null, durationSec, items: [], unit: open });
      navigation.replace('LessonComplete');
      return;
    }

    const passed = params.mode !== 'jump' || T.mistakes <= 1;
    if (params.mode === 'jump' && passed) setPlacement(params.unitIndex);
    const summary = recordSession(
      {
        mode: params.mode,
        lessonId: params.mode === 'lesson' ? params.lessonId : undefined,
        graded: T.graded,
        firstTryCorrect: T.firstTryCorrect,
        mistakes: T.mistakes,
        bestCombo: T.bestCombo,
        itemOutcomes: params.mode === 'jump' ? {} : T.outcomes,
        introduced: [...T.introduced],
        durationSec,
        retriesFixed: T.retriesFixed,
        xpOverride: params.mode === 'jump' && !passed ? 0 : undefined,
      },
      index,
    );
    setLast({
      mode: params.mode,
      summary,
      lessonId: params.mode === 'lesson' ? params.lessonId : undefined,
      durationSec,
      items,
      unit: params.mode === 'jump' ? params.unitIndex : undefined,
      passed,
    });
    navigation.replace('LessonComplete');
  }, [params, config, index, navigation, recordSession, setLast, setPlacement]);

  const next = useCallback(() => {
    setFeedback(null);
    setStatus('answering');
    checkFn.current = null;
    setCanCheck(false);
    if (idxRef.current + 1 >= queueRef.current.length) finish();
    else setIdx((i) => i + 1);
  }, [finish]);

  const grade = useCallback(
    (r: GradeResult) => {
      const s = queueRef.current[idxRef.current];
      if (!s) return;
      if (r.ungraded) {
        next();
        return;
      }
      const T = tally.current;
      const items = exerciseItems(s);
      const isRetry = s.kind === 'exercise' && !!s.retry;
      if (!isRetry) {
        T.graded += 1;
        if (r.correct) T.firstTryCorrect += 1;
        else T.mistakes += 1;
        for (const id of items) T.outcomes[id] = (T.outcomes[id] ?? true) && r.correct;
        if (s.kind === 'exercise' && s.tag !== undefined) {
          T.tagTotal[s.tag] = (T.tagTotal[s.tag] ?? 0) + 1;
          if (r.correct) T.tagRight[s.tag] = (T.tagRight[s.tag] ?? 0) + 1;
        }
      } else if (r.correct) {
        T.retriesFixed += 1;
      }
      const c = r.correct ? comboRef.current + 1 : 0;
      comboRef.current = c;
      setCombo(c);
      T.bestCombo = Math.max(T.bestCombo, c);
      if (!r.correct && !isRetry && isGradedMode && s.kind === 'exercise') {
        setQueue((q) => [...q, { ...s, key: s.key + '-r', retry: true }]);
      }
      sfx(r.correct ? 'correct' : 'wrong');
      haptic(r.correct ? 'success' : 'error');
      setStatus(r.correct ? 'correct' : 'wrong');
      const cheer = c >= 5 && c % 5 === 0 ? `${c} in a row! 🔥` : pickLine(config.copy.cheers, 'Nice!');
      setFeedback({
        correct: r.correct,
        title: r.correct ? cheer : pickLine(config.copy.encouragements, 'Not quite. You’ve got this.'),
        answer: r.answer,
        explain: s.kind === 'exercise' ? s.exercise.explain : undefined,
        say: r.say ?? stepSay(s),
        answerItem:
          s.kind === 'exercise' && s.exercise.type === 'choice' && s.exercise.optionItems
            ? index.items[s.exercise.optionItems[s.exercise.answer]]
            : undefined,
      });
    },
    [config, index, isGradedMode, next],
  );

  const onCheck = () => {
    const fn = checkFn.current;
    if (!fn) return;
    grade(fn());
  };

  const onIntroContinue = () => {
    if (step?.kind === 'intro') tally.current.introduced.add(step.item.id);
    next();
  };

  const shareStep = () => {
    if (!step) return;
    const s = stepShareText(step, index.items);
    if (s) navigation.navigate('Share', { kind: 'phrase', text: s.text, meaning: s.meaning });
  };

  if (!steps.length) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: t.colors.background, alignItems: 'center', justifyContent: 'center', padding: 24, gap: 16 }}>
        <Txt variant="h1" center>
          Nothing to practice yet
        </Txt>
        <Txt center muted>
          Finish a lesson first and your words will show up here.
        </Txt>
        <Button title="Back" onPress={() => navigation.goBack()} style={{ alignSelf: 'stretch' }} />
      </SafeAreaView>
    );
  }

  const answered = idx + (status === 'answering' ? 0 : 1);
  const progress = answered / Math.max(1, queue.length);
  const modeLabel =
    params.mode === 'practice' ? 'Practice' : params.mode === 'placement' ? 'Finding your level' : params.mode === 'jump' ? 'Jump-ahead check' : null;

  return (
    <SafeAreaView edges={['top', 'left', 'right', 'bottom']} style={{ flex: 1, backgroundColor: t.colors.background }}>
      <View style={{ flex: 1, width: '100%', maxWidth: 560, alignSelf: 'center' }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, paddingTop: 6, gap: 8 }}>
          <IconButton name="close" label="Leave lesson" onPress={() => setConfirmExit(true)} />
          <View style={{ flex: 1 }}>
            <ProgressBar value={progress} color={combo >= 3 ? t.colors.streak : t.colors.primary} />
          </View>
          <View style={{ minWidth: 54, alignItems: 'flex-end', paddingRight: 6 }}>
            {combo >= 3 ? (
              <PopIn key={combo}>
                <Text style={{ fontFamily: t.fonts.heavy, color: t.colors.streak, fontSize: 15 }}>🔥 {combo}</Text>
              </PopIn>
            ) : null}
          </View>
        </View>
        {modeLabel ? (
          <Txt variant="label" muted center style={{ marginTop: 6 }}>
            {modeLabel}
          </Txt>
        ) : null}
        <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 260 }} keyboardShouldPersistTaps="handled">
          {step?.kind === 'exercise' && step.retry ? (
            <View style={{ alignSelf: 'flex-start', backgroundColor: withAlpha(t.colors.accent, 0.18), borderRadius: 10, paddingHorizontal: 10, paddingVertical: 4, marginBottom: 12 }}>
              <Text style={{ fontFamily: t.fonts.heavy, fontSize: 12, letterSpacing: 1, color: t.colors.text }}>🔁 ONE MORE TRY</Text>
            </View>
          ) : null}
          {step ? <StepView key={step.key} step={step} status={status} setCheck={setCheck} complete={grade} /> : null}
        </ScrollView>
        {!feedback && step ? (
          <View style={{ position: 'absolute', left: 0, right: 0, bottom: 0, padding: 20, paddingBottom: 12, gap: 6, backgroundColor: t.colors.background }}>
            {step.kind === 'intro' ? (
              <Button title="Continue" onPress={onIntroContinue} testID="lesson-continue" />
            ) : step.exercise.type === 'speak' ? (
              <>
                <Button
                  title={config.course.speechLocale ? 'I said it' : 'I signed it'}
                  icon="checkmark-circle"
                  variant="success"
                  onPress={() => grade({ correct: true, ungraded: true })}
                  testID="lesson-said-it"
                />
                <Button title="Skip for now" variant="ghost" small onPress={() => grade({ correct: true, ungraded: true })} />
              </>
            ) : step.exercise.type === 'match' ||
              (step.exercise.type === 'custom' && (config.selfCompletingExercises ?? []).includes(step.exercise.kind)) ? null : (
              <>
                <Button title="Check" onPress={onCheck} disabled={!canCheck || status !== 'answering'} testID="lesson-check" />
                {step.exercise.type === 'listen' ? (
                  <Button title="Can’t listen now" variant="ghost" small onPress={() => grade({ correct: true, ungraded: true })} />
                ) : null}
              </>
            )}
          </View>
        ) : null}
      </View>
      {feedback ? (
        <FeedbackSheet
          correct={feedback.correct}
          title={feedback.title}
          answer={feedback.answer}
          explain={feedback.explain}
          say={feedback.say}
          answerItem={feedback.answerItem}
          onContinue={next}
          onShare={shareStep}
        />
      ) : null}
      <ConfirmModal
        visible={confirmExit}
        title="Leave this lesson?"
        body={params.mode === 'lesson' ? 'You’ll lose your progress in this lesson.' : 'You’ll lose this session’s progress.'}
        cancelLabel="Keep learning"
        confirmLabel="Leave"
        danger
        onCancel={() => setConfirmExit(false)}
        onConfirm={() => {
          setConfirmExit(false);
          stopSpeaking();
          navigation.goBack();
        }}
      />
    </SafeAreaView>
  );
}
