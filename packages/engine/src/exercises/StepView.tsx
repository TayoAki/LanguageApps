import React from 'react';
import { View } from 'react-native';

import { useApp } from '../AppContext';
import { speak } from '../audio/audio';
import { Txt } from '../components/primitives';
import type { Step } from '../logic/generator';
import type { GradeResult } from '../types';
import { BuildView } from './BuildView';
import { ChoiceView, ListenView, PictureView } from './ChoiceViews';
import { DialogueView, FillView } from './FillDialogueViews';
import { IntroCard } from './IntroCard';
import { MatchView } from './MatchView';
import { SpeakView } from './SpeakView';
import type { StepStatus } from './types';

export function StepView({
  step,
  status,
  setCheck,
  complete,
}: {
  step: Step;
  status: StepStatus;
  setCheck: (fn: (() => GradeResult) | null) => void;
  complete: (r: GradeResult) => void;
}) {
  const { config } = useApp();
  if (step.kind === 'intro') return <IntroCard item={step.item} />;
  const ex = step.exercise;
  const p = { status, setCheck, complete };
  switch (ex.type) {
    case 'choice':
      return <ChoiceView exercise={ex} {...p} />;
    case 'picture':
      return <PictureView exercise={ex} {...p} />;
    case 'listen':
      return <ListenView exercise={ex} {...p} />;
    case 'build':
      return <BuildView exercise={ex} {...p} />;
    case 'match':
      return <MatchView exercise={ex} {...p} />;
    case 'fill':
      return <FillView exercise={ex} {...p} />;
    case 'dialogue':
      return <DialogueView exercise={ex} {...p} />;
    case 'speak':
      return <SpeakView exercise={ex} {...p} />;
    case 'custom': {
      const Comp = config.customExercises?.[ex.kind];
      if (!Comp) {
        return (
          <View>
            <Txt variant="h2">This exercise isn't available.</Txt>
          </View>
        );
      }
      return <Comp data={ex.data} status={status} setCheck={setCheck} complete={complete} speak={speak} />;
    }
    default:
      return null;
  }
}

/** Text to read aloud for a step's answer in the feedback sheet. */
export function stepSay(step: Step): string | null {
  if (step.kind === 'intro') return null;
  const ex = step.exercise;
  switch (ex.type) {
    case 'choice':
      return ex.optionsAreTarget ? ex.options[ex.answer] : ex.say ?? null;
    case 'picture':
    case 'build':
      return ex.say ?? null;
    case 'listen':
      return ex.say;
    case 'fill':
      return ex.say ?? null;
    case 'dialogue': {
      const line = ex.lines.find((l) => l.blank);
      return line ? line.text.split('___').join(ex.options[ex.answer]) : null;
    }
    default:
      return null;
  }
}

/** Target-language text to put on a "share this phrase" card. */
export function stepShareText(step: Step, items: Record<string, { text: string; meaning: string }>): { text: string; meaning: string } | null {
  if (step.kind === 'intro') return { text: step.item.text, meaning: step.item.meaning };
  const id = step.exercise.items?.[0];
  if (id && items[id]) return { text: items[id].text, meaning: items[id].meaning };
  return null;
}
