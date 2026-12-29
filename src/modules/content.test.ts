import { describe, expect, it } from 'vitest';
import { guides } from './devicecare/content';
import { validateGuide } from './devicecare/content/validate';
import { demoBoard } from './myvoice/data/board';
import { routineTemplates } from './myday/data/templates';

describe('DeviceCare content', () => {
  it.each(guides.map((g) => [g.meta.id, g] as const))('%s is valid', (_id, g) => {
    expect(validateGuide(g)).toEqual([]);
  });
});

describe('MyVoice demo board', () => {
  it('every referenced symbol exists and has both languages', () => {
    const ids = [
      ...demoBoard.coreWordIds,
      ...demoBoard.urgentIds,
      ...demoBoard.categories.flatMap((c) => c.symbolIds),
    ];
    for (const id of ids) {
      const sym = demoBoard.symbols[id];
      expect(sym, `missing symbol ${id}`).toBeDefined();
      expect(sym.label.en && sym.label.ta, `symbol ${id} needs en+ta`).toBeTruthy();
    }
  });

  it('has the four urgent shortcuts and six categories (MVP spec)', () => {
    expect(demoBoard.urgentIds).toEqual(['pain', 'stop', 'help', 'toilet']);
    expect(demoBoard.categories).toHaveLength(6);
  });
});

describe('MyDay templates', () => {
  it('has the three demo routines with bilingual steps', () => {
    expect(routineTemplates.map((r) => r.id)).toEqual(['wash-hands', 'brush-teeth', 'ready-for-work']);
    for (const r of routineTemplates)
      for (const s of r.steps) expect(s.text.en && s.text.ta, `${r.id}/${s.id}`).toBeTruthy();
  });
});
