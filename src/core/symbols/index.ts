import mulberryKeys from './mulberry-keys.json';
import customKeys from './custom-keys.json';

/**
 * Picture symbols shipped with the app.
 *  - Mulberry Symbols (CC BY-SA 4.0), copied by scripts/import-symbols.mjs
 *  - a few drawn for this project where Mulberry has no match (core words,
 *    South Indian food, quantities)
 * A symbol is referred to by its key everywhere (boards, routines, guides),
 * so the set can be swapped later without touching content.
 */
const MULBERRY = new Set<string>(mulberryKeys);
const CUSTOM = new Set<string>(customKeys);

export type SymbolKey = string;

export function hasSymbol(key?: string): key is SymbolKey {
  return !!key && (MULBERRY.has(key) || CUSTOM.has(key));
}

export function symbolUrl(key: SymbolKey): string {
  return MULBERRY.has(key) ? `./symbols/mulberry/${key}.svg` : `./symbols/custom/${key}.svg`;
}

/** Every symbol, for the picture picker in the editors. */
export const ALL_SYMBOLS: SymbolKey[] = [...MULBERRY, ...CUSTOM].sort();

/** Readable name for search ("brush-teeth" -> "brush teeth"). */
export function symbolName(key: SymbolKey): string {
  return key.replaceAll('-', ' ');
}

export const SYMBOL_CREDIT =
  'Symbols: Mulberry Symbols © Steve Lee, CC BY-SA 4.0 (mulberrysymbols.org). Some symbols drawn for this project.';
