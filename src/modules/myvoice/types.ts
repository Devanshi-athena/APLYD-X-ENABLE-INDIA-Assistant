import type { Localized } from '@/core/i18n/types';

/**
 * A picture that can be selected. `speech` is what is spoken when it differs
 * from the label (e.g. label "Water", speech "I want water").
 *
 * NOTE (research question): Tamil word order differs from English, so joining
 * single words does not always make a natural Tamil sentence. The prototype
 * therefore supports whole-phrase symbols as well as single words.
 */
export interface AacSymbol {
  id: string;
  label: Localized;
  speech?: Localized;
  /** Path under public/symbols (Mulberry SVG) or an uploaded photo. */
  image?: string;
  /** Placeholder until licensed symbols are added. */
  emoji?: string;
  /** Pre-generated audio files under public/audio. */
  audio?: Partial<Localized>;
}

export interface AacCategory {
  id: string;
  label: Localized;
  emoji?: string;
  image?: string;
  symbolIds: string[];
}

export interface AacBoard {
  /** Always-visible core words; positions never change (motor planning). */
  coreWordIds: string[];
  /** Pain / Stop / Help / Toilet: reachable from every screen (MV-07). */
  urgentIds: string[];
  categories: AacCategory[];
  symbols: Record<string, AacSymbol>;
}

/** Stored in IndexedDB: a word or photo added on the device (MV-08). */
export interface CustomSymbol extends AacSymbol {
  profileId: string;
  categoryId: string;
  photo?: Blob;
  recording?: Partial<Record<'en' | 'ta', Blob>>;
  createdAt: number;
}

/** "It's not here" list for the caregiver to review later. */
export interface MissingWord {
  id?: number;
  profileId: string;
  note: string;
  createdAt: number;
}
