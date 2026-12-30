import type { ScheduleItem } from './types';

/** Pure schedule logic (no browser or database), unit-tested. */

export function byOrder(items: ScheduleItem[]): ScheduleItem[] {
  return [...items].sort((a, b) => a.order - b.order);
}

/** Items on today's plan. Replaced items are hidden (they only appear on the change card). */
export function activeItems(items: ScheduleItem[]): ScheduleItem[] {
  return byOrder(items).filter((i) => !i.replacedBy);
}

/** "Now" is the first not-yet-done item; "next" the one after it (MD-01). */
export function nowAndNext(items: ScheduleItem[]): { now?: ScheduleItem; next?: ScheduleItem } {
  const todo = activeItems(items).filter((i) => i.status === 'todo');
  return { now: todo[0], next: todo[1] };
}

export function isDayComplete(items: ScheduleItem[]): boolean {
  const active = activeItems(items);
  return active.length > 0 && active.every((i) => i.status !== 'todo');
}

/** A change the user has not yet acknowledged: old item and its replacement. */
export function pendingChange(items: ScheduleItem[]): { from: ScheduleItem; to: ScheduleItem } | null {
  for (const from of byOrder(items)) {
    if (!from.replacedBy || from.changeSeen) continue;
    const to = items.find((i) => i.id === from.replacedBy);
    if (to) return { from, to };
  }
  return null;
}

/** Renumber orders 0..n-1 after inserting `item` right after `afterId`. */
export function insertAfter(items: ScheduleItem[], afterId: string, item: ScheduleItem): ScheduleItem[] {
  const sorted = byOrder(items);
  const at = sorted.findIndex((i) => i.id === afterId);
  sorted.splice(at < 0 ? sorted.length : at + 1, 0, item);
  return sorted.map((i, order) => ({ ...i, order }));
}

/** Swap an active item with its active neighbour (dir -1 up, +1 down). */
export function move(items: ScheduleItem[], id: string, dir: -1 | 1): ScheduleItem[] {
  const active = activeItems(items);
  const i = active.findIndex((x) => x.id === id);
  const j = i + dir;
  if (i < 0 || j < 0 || j >= active.length) return items;
  const a = active[i];
  const b = active[j];
  return items.map((x) => (x.id === a.id ? { ...x, order: b.order } : x.id === b.id ? { ...x, order: a.order } : x));
}

/** Keep a saved step index valid if the routine was edited meanwhile. */
export function clampStep(index: number, stepCount: number): number {
  if (stepCount <= 0) return 0;
  return Math.min(Math.max(0, index), stepCount - 1);
}
