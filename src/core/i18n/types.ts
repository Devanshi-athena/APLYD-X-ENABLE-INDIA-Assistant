export type Lang = 'en' | 'ta';

/** Any text shown to users exists in both languages. */
export interface Localized {
  en: string;
  ta: string;
}

export const LANGS: Lang[] = ['en', 'ta'];

/** BCP-47 tags used for device text-to-speech. */
export const SPEECH_LANG: Record<Lang, string> = { en: 'en-IN', ta: 'ta-IN' };
