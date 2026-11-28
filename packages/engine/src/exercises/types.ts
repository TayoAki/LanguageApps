import type { GradeResult } from '../types';

export type StepStatus = 'answering' | 'correct' | 'wrong';

export interface ExerciseViewProps<E> {
  exercise: E;
  status: StepStatus;
  setCheck: (fn: (() => GradeResult) | null) => void;
  complete: (r: GradeResult) => void;
}
