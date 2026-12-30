import type { Lang, Localized } from '@/core/i18n/types';

/**
 * Word types, colour-coded the way most AAC boards are (modified Fitzgerald
 * key), so users learn where kinds of words live.
 */
export type WordKind = 'person' | 'action' | 'describe' | 'social' | 'question' | 'thing' | 'negation' | 'urgent';

/**
 * A picture that can be selected. `speech` is what is spoken when it is used
 * on its own and differs from the label (label "Water", speech "I want water").
 */
export interface AacSymbol {
  id: string;
  label: Localized;
  speech?: Localized;
  /** Symbol key from the shipped library (src/core/symbols). */
  symbol?: string;
  kind?: WordKind;
  /** Placeholder for words without a picture. */
  emoji?: string;
  /** Pre-generated audio files under public/audio. */
  audio?: Partial<Localized>;
}

export interface AacCategory {
  id: string;
  label: Localized;
  symbol: string;
  symbolIds: string[];
}

export interface AacBoard {
  /** Always-visible core words; positions never change (motor planning). */
  coreWordIds: string[];
  /** Pain / Stop / Help / Toilet: one tap from every screen (MV-07). */
  urgentIds: string[];
  categories: AacCategory[];
  symbols: Record<string, AacSymbol>;
}

/** Stored in IndexedDB: a word or photo added on the device (MV-08). */
export interface CustomSymbol extends AacSymbol {
  profileId: string;
  categoryId: string;
  photo?: Blob;
  recording?: Partial<Record<Lang, Blob>>;
  createdAt: number;
}

/** "It's not here" list for the helper to review later. */
export interface MissingWord {
  id?: number;
  profileId: string;
  note: string;
  createdAt: number;
}
