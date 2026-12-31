import { describe, expect, it } from 'vitest';
import { hasSymbol } from '@/core/symbols';
import { guides, DEVICE_TYPES, guideFor } from './devicecare/content';
import { validateGuide } from './devicecare/content/validate';
import { demoBoard } from './myvoice/data/board';
import { routineTemplates } from './myday/data/templates';
import { CHANGE_REASONS, DEFAULT_DAY, ROUTINE_SYMBOLS, THEN_OPTIONS } from './myday/data/presets';

describe('DeviceCare content', () => {
  it.each(guides.map((g) => [g.meta.id, g] as const))('%s is valid', (_id, g) => {
    expect(validateGuide(g)).toEqual([]);
  });

  it('uses only symbols that ship with the app', () => {
    for (const g of guides) {
      for (const f of g.redFlags) if (f.symbol) expect(hasSymbol(f.symbol), f.symbol).toBe(true);
      for (const u of g.usage) if (u.symbol) expect(hasSymbol(u.symbol), u.symbol).toBe(true);
    }
    for (const t of DEVICE_TYPES) expect(hasSymbol(t.symbol), t.symbol).toBe(true);
  });

  it('never shows a guide for a device type without one (DC-09)', () => {
    expect(guideFor('manual-wheelchair', new Date('2027-01-01')).state).toBe('ok');
    expect(guideFor('power-wheelchair').state).toBe('none');
    expect(guideFor('power-wheelchair').guide).toBeUndefined();
  });

  it('hides a guide after its review date (DC-11)', () => {
    const r = guideFor('manual-wheelchair', new Date('2030-01-01'));
    expect(r.state).toBe('expired');
    expect(r.guide).toBeUndefined();
  });
});

describe('MyVoice demo board', () => {
  it('every referenced word exists, has a label and a shipped symbol', () => {
    const ids = [...demoBoard.coreWordIds, ...demoBoard.urgentIds, ...demoBoard.categories.flatMap((c) => c.symbolIds)];
    for (const id of ids) {
      const sym = demoBoard.symbols[id];
      expect(sym, `missing word ${id}`).toBeDefined();
      expect(sym.label.en, `word ${id} needs English`).toBeTruthy();
      expect(hasSymbol(sym.symbol), `word ${id} symbol ${sym.symbol}`).toBe(true);
    }
    for (const c of demoBoard.categories) expect(hasSymbol(c.symbol), c.symbol).toBe(true);
  });

  it('has the four urgent shortcuts and a fixed core row', () => {
    expect(demoBoard.urgentIds).toEqual(['pain', 'stop', 'help', 'toilet']);
    expect(demoBoard.coreWordIds).toHaveLength(12);
  });

  it('keeps a small starter vocabulary (about 30-50 words) with each word in one place', () => {
    const placed = [...demoBoard.coreWordIds, ...demoBoard.urgentIds, ...demoBoard.categories.flatMap((c) => c.symbolIds)];
    expect(placed.length).toBeLessThanOrEqual(50);
    expect(new Set(placed).size).toBe(placed.length);
    expect(Object.keys(demoBoard.symbols).sort()).toEqual([...placed].sort());
  });
});

describe('MyDay templates', () => {
  it('includes the three routines from the deck', () => {
    const ids = routineTemplates.map((r) => r.id);
    for (const id of ['wash-hands', 'brush-teeth', 'ready-for-work']) expect(ids).toContain(id);
  });

  it('every step has text and a shipped symbol', () => {
    for (const r of routineTemplates) {
      expect(hasSymbol(r.symbol), `${r.id} symbol`).toBe(true);
      for (const s of r.steps) {
        expect(s.text.en, `${r.id}/${s.id}`).toBeTruthy();
        expect(hasSymbol(s.symbol), `${r.id}/${s.id} symbol ${s.symbol}`).toBe(true);
      }
    }
  });

  it('presets point at real routines and symbols', () => {
    for (const id of DEFAULT_DAY) expect(routineTemplates.some((r) => r.id === id), id).toBe(true);
    for (const p of [...THEN_OPTIONS, ...CHANGE_REASONS]) expect(hasSymbol(p.symbol), p.symbol).toBe(true);
    for (const k of ROUTINE_SYMBOLS) expect(hasSymbol(k), k).toBe(true);
  });
});
