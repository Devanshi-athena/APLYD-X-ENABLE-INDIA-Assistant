import type { Lang, Localized } from '@/core/i18n/types';

export interface RoutineStep {
  id: string;
  text: Localized;
  /** Symbol key from the shipped library. */
  symbol?: string;
  /** Older custom content only. */
  emoji?: string;
  image?: string;
  /** Photo taken on the device (custom routines). */
  photo?: Blob;
  /** Pre-generated audio files under public/audio. */
  audio?: Partial<Localized>;
  /** Helper's own recorded prompt. */
  recording?: Partial<Record<Lang, Blob>>;
  /** Optional, never forced (MD-08). */
  timerSeconds?: number;
}

export interface Routine {
  id: string;
  title: Localized;
  symbol?: string;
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
  changeReasonSymbol?: string;
  changeReasonEmoji?: string;
  /** The user has acknowledged the change card. */
  changeSeen?: boolean;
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
  thenSymbol?: string;
  thenEmoji?: string;
}
