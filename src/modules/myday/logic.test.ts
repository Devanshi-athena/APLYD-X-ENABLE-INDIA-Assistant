import { describe, expect, it } from 'vitest';
import { activeItems, clampStep, insertAfter, isDayComplete, move, nowAndNext, pendingChange } from './logic';
import type { ScheduleItem } from './types';

const item = (id: string, order: number, status: ScheduleItem['status'] = 'todo', extra: Partial<ScheduleItem> = {}): ScheduleItem => ({
  id,
  profileId: 'p',
  routineId: `r-${id}`,
  order,
  status,
  ...extra,
});

describe('MyDay schedule logic', () => {
  it('now is the first todo item and next the one after (MD-01)', () => {
    const s = [item('c', 2), item('a', 0, 'done'), item('b', 1), item('d', 3)];
    const { now, next } = nowAndNext(s);
    expect(now?.id).toBe('b');
    expect(next?.id).toBe('c');
  });

  it('skipped items stay on the plan but are not "now" (MD-05)', () => {
    const s = [item('a', 0, 'skipped'), item('b', 1)];
    expect(activeItems(s).map((i) => i.id)).toEqual(['a', 'b']);
    expect(nowAndNext(s).now?.id).toBe('b');
  });

  it('day is complete when nothing is left to do', () => {
    expect(isDayComplete([item('a', 0, 'done'), item('b', 1, 'skipped')])).toBe(true);
    expect(isDayComplete([item('a', 0, 'done'), item('b', 1)])).toBe(false);
    expect(isDayComplete([])).toBe(false);
  });

  it('a plan change hides the old item and waits for acknowledgement (MD-10)', () => {
    const s = insertAfter([item('a', 0), item('b', 1)], 'a', item('new', 99)).map((i) =>
      i.id === 'a' ? { ...i, replacedBy: 'new' } : i,
    );
    expect(activeItems(s).map((i) => i.id)).toEqual(['new', 'b']);
    expect(pendingChange(s)).toMatchObject({ from: { id: 'a' }, to: { id: 'new' } });
    const seen = s.map((i) => (i.id === 'a' ? { ...i, changeSeen: true } : i));
    expect(pendingChange(seen)).toBeNull();
  });

  it('moves items up and down among active items', () => {
    const s = [item('a', 0), item('b', 1), item('c', 2)];
    expect(activeItems(move(s, 'c', -1)).map((i) => i.id)).toEqual(['a', 'c', 'b']);
    expect(move(s, 'a', -1)).toBe(s);
  });

  it('clamps a saved step after the routine was shortened', () => {
    expect(clampStep(5, 3)).toBe(2);
    expect(clampStep(-1, 3)).toBe(0);
    expect(clampStep(2, 0)).toBe(0);
  });
});
