import type { Localized } from '@/core/i18n/types';

/** Demo plan for a new profile. */
export const DEFAULT_DAY = ['brush-teeth', 'wash-hands', 'ready-for-work', 'take-medicine', 'bedtime'];

export interface Preset {
  id: string;
  label: Localized;
  symbol: string;
}

/** Things to look forward to on the First–Then board. The user chooses. */
export const THEN_OPTIONS: Preset[] = [
  { id: 'music', label: { en: 'Music' }, symbol: 'music' },
  { id: 'tv', label: { en: 'Watch TV' }, symbol: 'tv' },
  { id: 'outside', label: { en: 'Go outside' }, symbol: 'go-outside' },
  { id: 'snack', label: { en: 'Snack' }, symbol: 'biscuits' },
  { id: 'tea', label: { en: 'Tea break' }, symbol: 'tea' },
  { id: 'rest', label: { en: 'Rest' }, symbol: 'rest' },
  { id: 'call', label: { en: 'Call family' }, symbol: 'phone' },
  { id: 'computer', label: { en: 'Computer' }, symbol: 'computer' },
];

/** Picture reasons for a plan change (MD-10). */
export const CHANGE_REASONS: Preset[] = [
  { id: 'changed', label: { en: 'The plan changed' }, symbol: 'calendar' },
  { id: 'helper-away', label: { en: 'Your helper is away' }, symbol: 'teacher' },
  { id: 'materials', label: { en: 'Things are not ready' }, symbol: 'bag' },
  { id: 'weather', label: { en: 'Because of the weather' }, symbol: 'outside' },
  { id: 'closed', label: { en: 'The place is closed' }, symbol: 'door' },
  { id: 'late', label: { en: 'Running late' }, symbol: 'clock' },
];

/** Pictures offered first when naming a new routine (any symbol can be searched). */
export const ROUTINE_SYMBOLS = ['wash-hands', 'brush-teeth', 'work', 'medicine', 'lunch', 'bed-time', 'get-dressed', 'shower', 'tidy', 'cook', 'bus', 'shop'];

export const TIMER_OPTIONS = [0, 10, 20, 30, 60, 120];
