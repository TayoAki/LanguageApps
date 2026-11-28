import React, { createContext, useContext, useMemo } from 'react';

import type { AppConfig, Item, Lesson, Unit } from './types';
import { buildTheme, type Theme } from './theme/theme';
import { indexCourse, type CourseIndex } from './logic/course';

export interface AppContextValue {
  config: AppConfig;
  theme: Theme;
  index: CourseIndex;
}

const Ctx = createContext<AppContextValue | null>(null);

export function AppProvider({ config, children }: { config: AppConfig; children: React.ReactNode }) {
  const value = useMemo<AppContextValue>(
    () => ({ config, theme: buildTheme(config.theme), index: indexCourse(config.course) }),
    [config],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useApp(): AppContextValue {
  const v = useContext(Ctx);
  if (!v) throw new Error('useApp must be used inside <AppProvider>');
  return v;
}

export function useTheme(): Theme {
  return useApp().theme;
}

export type { Item, Lesson, Unit };
