export type Lang = 'en' | 'ta';

/**
 * Any text shown to users. English is required; Tamil is added when content
 * has been translated and checked by a native speaker (hidden until then).
 */
export interface Localized {
  en: string;
  ta?: string;
}

export const LANGS: Lang[] = ['en', 'ta'];

/** BCP-47 tags used for device text-to-speech. */
export const SPEECH_LANG: Record<Lang, string> = { en: 'en-IN', ta: 'ta-IN' };
