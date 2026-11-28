import { create } from 'zustand';

import type { SessionMode } from '../logic/progress';
import type { SessionSummary } from './store';

export interface LastSession {
  mode: SessionMode;
  summary: SessionSummary | null;
  lessonId?: string;
  durationSec: number;
  /** Items practiced or introduced this session. */
  items: string[];
  /** Placement: units opened. Jump: target unit. */
  unit?: number;
  passed?: boolean;
}

/** Ephemeral (not persisted) hand-off between the lesson player and the result screens. */
export const useSession = create<{ last: LastSession | null; setLast: (s: LastSession) => void }>((set) => ({
  last: null,
  setLast: (last) => set({ last }),
}));
