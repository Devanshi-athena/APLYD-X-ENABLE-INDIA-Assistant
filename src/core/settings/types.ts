import type { Lang } from '../i18n/types';

export type ScanMode = 'off' | 'one-switch' | 'two-switch';

export interface Settings {
  lang: Lang;
  /** Root font scale. 2 = 200% (WCAG resize requirement, DC-08). */
  textScale: 1 | 1.25 | 1.5 | 2;
  highContrast: boolean;
  reduceMotion: boolean;
  soundOn: boolean;
  scanMode: ScanMode;
  /** Auto-scan step time for one-switch mode. */
  scanSpeedMs: number;
  /** MyVoice grid columns (MV-05: 2 up to 6 columns => up to 36 cells). */
  gridColumns: 2 | 3 | 4 | 5 | 6;
  /** Touch must be held this long to select (tremor / accidental taps). 0 = normal tap. */
  holdMs: number;
  /** Ignore a second activation within this time (repeat-tap guard). */
  repeatGuardMs: number;
  /** MyDay step timers can be switched off entirely (MD-08). */
  timersOn: boolean;
  /** Sound, vibration and motion are set independently (MD-11). */
  vibrationOn: boolean;
  /** First-run setup finished. */
  onboarded: boolean;
  activeProfileId: string;
}

export const DEFAULT_SETTINGS: Settings = {
  lang: 'en',
  textScale: 1,
  highContrast: false,
  reduceMotion: false,
  soundOn: true,
  scanMode: 'off',
  scanSpeedMs: 1500,
  gridColumns: 3,
  holdMs: 0,
  repeatGuardMs: 0,
  timersOn: true,
  vibrationOn: true,
  onboarded: false,
  activeProfileId: 'demo',
};
