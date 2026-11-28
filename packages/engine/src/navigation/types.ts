import type { NavigatorScreenParams } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

export type LessonParams =
  | { mode: 'lesson'; lessonId: string }
  | { mode: 'practice' }
  | { mode: 'placement' }
  | { mode: 'jump'; unitIndex: number };

export type ShareKind = 'streak' | 'lesson' | 'phrase' | 'invite' | 'win';

export type TabParamList = {
  Learn: undefined;
  Practice: undefined;
  Quests: undefined;
  Profile: undefined;
};

export type RootStackParamList = {
  Onboarding: undefined;
  Tabs: NavigatorScreenParams<TabParamList> | undefined;
  Lesson: LessonParams;
  LessonComplete: undefined;
  Streak: { celebrate?: boolean } | undefined;
  Share: { kind?: ShareKind; lessonId?: string; itemId?: string; text?: string; meaning?: string } | undefined;
  UnitGuide: { unitId: string };
  Settings: undefined;
  Privacy: undefined;
  Phrasebook: undefined;
  Tool: { toolId: string };
};

export type RootScreenProps<K extends keyof RootStackParamList> = NativeStackScreenProps<RootStackParamList, K>;
