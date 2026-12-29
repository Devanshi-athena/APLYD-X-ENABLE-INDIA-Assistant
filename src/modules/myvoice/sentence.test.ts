import { describe, expect, it } from 'vitest';
import { emptySentence, sentenceReducer, sentenceText, type SentenceItem } from './sentence';
import { demoBoard } from './data/board';

const item = (id: string): SentenceItem => ({ uid: id, symbol: demoBoard.symbols[id] });

describe('sentence (MV-01, MV-03)', () => {
  it('adds symbols in order and builds text in both languages', () => {
    let s = sentenceReducer(emptySentence, { type: 'add', item: item('water') });
    s = sentenceReducer(s, { type: 'add', item: item('more') });
    expect(sentenceText(s.items, 'en')).toBe('I want water more');
    expect(sentenceText(s.items, 'ta')).toBe('எனக்கு தண்ணீர் வேண்டும் இன்னும்');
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
