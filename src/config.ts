import type { Lang } from './core/i18n/types';

/**
 * Languages offered to users. Content and code stay bilingual (English and
 * Tamil); add 'ta' here to switch Tamil back on everywhere.
 */
export const ENABLED_LANGS: Lang[] = ['en'];

export const isMultilingual = ENABLED_LANGS.length > 1;
