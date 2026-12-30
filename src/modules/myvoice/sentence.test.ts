import { describe, expect, it } from 'vitest';
import { emptySentence, sentenceReducer, sentenceText, type SentenceItem } from './sentence';
import { demoBoard } from './data/board';

const item = (id: string): SentenceItem => ({ uid: id, symbol: demoBoard.symbols[id] });

describe('sentence (MV-01, MV-03)', () => {
  it('a single picture speaks its full phrase', () => {
    const s = sentenceReducer(emptySentence, { type: 'add', item: item('water') });
    expect(sentenceText(s.items, 'en')).toBe('I want water');
    // Tamil is not written yet: falls back to English rather than showing nothing.
    expect(sentenceText(s.items, 'ta')).toBe('I want water');
  });

  it('several pictures speak only their own words, in order (no hidden words)', () => {
    let s = sentenceReducer(emptySentence, { type: 'add', item: item('idli') });
    s = sentenceReducer(s, { type: 'add', item: item('more') });
    expect(sentenceText(s.items, 'en')).toBe('Idli more');
  });

  it('words cleared before are never spoken again', () => {
    let s = sentenceReducer(emptySentence, { type: 'add', item: item('i') });
    s = sentenceReducer(s, { type: 'add', item: item('want') });
    s = sentenceReducer(s, { type: 'clear' });
    s = sentenceReducer(s, { type: 'add', item: item('idli') });
    s = sentenceReducer(s, { type: 'add', item: item('more') });
    expect(sentenceText(s.items, 'en')).toBe('Idli more');
  });

  it('undo removes only the last item', () => {
    let s = sentenceReducer(emptySentence, { type: 'add', item: item('i') });
    s = sentenceReducer(s, { type: 'add', item: item('want') });
    s = sentenceReducer(s, { type: 'undo' });
    expect(s.items.map((i) => i.uid)).toEqual(['i']);
  });

  it('clear can be reversed once, and adding a new word forgets the cleared sentence', () => {
    let s = sentenceReducer(emptySentence, { type: 'add', item: item('i') });
    s = sentenceReducer(s, { type: 'clear' });
    expect(s.items).toEqual([]);
    s = sentenceReducer(s, { type: 'restore' });
    expect(s.items.map((i) => i.uid)).toEqual(['i']);
    expect(sentenceReducer(s, { type: 'restore' })).toBe(s);

    s = sentenceReducer(s, { type: 'clear' });
    s = sentenceReducer(s, { type: 'add', item: item('no') });
    expect(s.lastCleared).toBeNull();
  });
});
