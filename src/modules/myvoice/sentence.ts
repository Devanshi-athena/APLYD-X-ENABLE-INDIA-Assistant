import type { Lang } from '@/core/i18n/types';
import type { AacSymbol } from './types';

/** Pure sentence logic (no browser APIs) so it can be unit-tested. */
export interface SentenceItem {
  uid: string;
  symbol: AacSymbol;
  recording?: Partial<Record<Lang, Blob>>;
  photo?: Blob;
}

export interface SentenceState {
  items: SentenceItem[];
  /** "Clear can be reversed once" (MV-03). */
  lastCleared: SentenceItem[] | null;
}

export type SentenceAction =
  | { type: 'add'; item: SentenceItem }
  | { type: 'undo' }
  | { type: 'clear' }
  | { type: 'restore' };

export const emptySentence: SentenceState = { items: [], lastCleared: null };

export function sentenceReducer(state: SentenceState, action: SentenceAction): SentenceState {
  switch (action.type) {
    case 'add':
      return { items: [...state.items, action.item], lastCleared: null };
    case 'undo':
      // Removes only the last item (MV-03).
      return { ...state, items: state.items.slice(0, -1) };
    case 'clear':
      return state.items.length ? { items: [], lastCleared: state.items } : state;
    case 'restore':
      return state.lastCleared ? { items: state.lastCleared, lastCleared: null } : state;
  }
}

/** A picture on its own: its full phrase if it has one ("Water" -> "I want water"). */
export function spokenText(symbol: AacSymbol, lang: Lang): string {
  const t = symbol.speech ?? symbol.label;
  return t[lang] || t.en;
}

function labelText(symbol: AacSymbol, lang: Lang): string {
  return symbol.label[lang] || symbol.label.en;
}

/**
 * What is spoken and shown for the whole sentence. Exactly what the user sees:
 * a single picture uses its phrase; in a longer sentence each picture says
 * only its own word, so no hidden words are added.
 */
export function sentenceText(items: SentenceItem[], lang: Lang): string {
  if (items.length === 1) return spokenText(items[0].symbol, lang);
  return items.map((i) => labelText(i.symbol, lang)).join(' ');
}
