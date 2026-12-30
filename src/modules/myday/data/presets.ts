import type { Localized } from '@/core/i18n/types';

/** Demo plan for a new profile (deck: handwashing, brushing teeth, getting ready for work). */
export const DEFAULT_DAY = ['brush-teeth', 'wash-hands', 'ready-for-work'];

export interface Preset {
  id: string;
  label: Localized;
  emoji: string;
}

/** Things to look forward to on the First–Then board. The user chooses. */
export const THEN_OPTIONS: Preset[] = [
  { id: 'music', label: { en: 'Music time', ta: 'இசை நேரம்' }, emoji: '🎵' },
  { id: 'tv', label: { en: 'Watch TV', ta: 'டிவி பார்' }, emoji: '📺' },
  { id: 'outside', label: { en: 'Go outside', ta: 'வெளியே செல்' }, emoji: '🌳' },
  { id: 'snack', label: { en: 'Snack', ta: 'சிற்றுண்டி' }, emoji: '🍪' },
  { id: 'rest', label: { en: 'Rest', ta: 'ஓய்வு' }, emoji: '🛋️' },
  { id: 'call', label: { en: 'Call family', ta: 'குடும்பத்தை அழை' }, emoji: '📞' },
];

/** Picture reasons for a plan change (MD-10). */
export const CHANGE_REASONS: Preset[] = [
  { id: 'changed', label: { en: 'The plan changed', ta: 'திட்டம் மாறியது' }, emoji: '🔄' },
  { id: 'materials', label: { en: 'No materials today', ta: 'இன்று பொருட்கள் இல்லை' }, emoji: '📦' },
  { id: 'helper-away', label: { en: 'Helper is away', ta: 'உதவியாளர் இல்லை' }, emoji: '🧑‍🏫' },
  { id: 'weather', label: { en: 'Because of the weather', ta: 'வானிலை காரணமாக' }, emoji: '🌧️' },
  { id: 'closed', label: { en: 'The place is closed', ta: 'இடம் மூடப்பட்டுள்ளது' }, emoji: '🚫' },
  { id: 'late', label: { en: 'Running late', ta: 'தாமதமாகிறது' }, emoji: '⏰' },
];

export const ROUTINE_EMOJI = ['🧼', '🪥', '🎒', '👕', '🍽️', '🧹', '📦', '🚌', '🛏️', '📚', '🧺', '⭐'];

export const TIMER_OPTIONS = [0, 10, 20, 30, 60, 120];
