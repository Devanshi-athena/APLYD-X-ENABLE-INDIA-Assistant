import type { Localized } from '@/core/i18n/types';

export interface RoutineStep {
  id: string;
  text: Localized;
  emoji?: string;
  image?: string;
  audio?: Partial<Localized>;
  /** Optional, never forced (MD-08). */
  timerSeconds?: number;
}

export interface Routine {
  id: string;
  title: Localized;
  emoji?: string;
  steps: RoutineStep[];
  source: 'template' | 'custom';
  /** Custom routines belong to one profile; templates are shared. */
  profileId?: string;
  updatedAt: number;
}

export type ScheduleStatus = 'todo' | 'done' | 'skipped';

export interface ScheduleItem {
  id: string;
  profileId: string;
  routineId: string;
  order: number;
  status: ScheduleStatus;
  /** Set when a plan change replaces this item (MD-10). */
  replacedBy?: string;
  changeReason?: Localized;
}

/** Saved after every tap so a restart resumes at the same step (MD-04). */
export interface RoutineProgress {
  profileId: string;
  routineId: string;
  stepIndex: number;
  paused: boolean;
  updatedAt: number;
}

export interface FirstThen {
  profileId: string;
  firstRoutineId: string;
  thenLabel: Localized;
  thenEmoji?: string;
}
