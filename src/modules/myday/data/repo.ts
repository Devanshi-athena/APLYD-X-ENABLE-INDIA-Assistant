import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '@/data/db';
import { uid } from '@/shared/media';
import type { Localized } from '@/core/i18n/types';
import { routineTemplates } from './templates';
import { DEFAULT_DAY, type Preset } from './presets';
import { byOrder, insertAfter, move } from '../logic';
import type { Routine, ScheduleItem, ScheduleStatus } from '../types';

/** All MyDay reads and writes. Screens never touch the database directly. */

// ---------- routines ----------

/** Ready-made templates plus routines made on this device for the profile. */
export function useRoutines(pid: string): Routine[] | undefined {
  return useLiveQuery(async () => {
    const custom = await db.routines.where('profileId').equals(pid).sortBy('updatedAt');
    return [...routineTemplates, ...custom];
  }, [pid]);
}

export function useRoutineMap(pid: string): Map<string, Routine> | undefined {
  const list = useRoutines(pid);
  return list && new Map(list.map((r) => [r.id, r]));
}

export function copyRoutine(source: Routine, pid: string, suffix: Localized): Routine {
  return {
    ...source,
    id: uid(),
    title: { en: `${source.title.en} ${suffix.en}`, ta: `${source.title.ta} ${suffix.ta}` },
    steps: source.steps.map((s) => ({ ...s, id: uid() })),
    source: 'custom',
    profileId: pid,
    updatedAt: Date.now(),
  };
}

export async function saveRoutine(routine: Routine): Promise<void> {
  await db.routines.put({ ...routine, source: 'custom', updatedAt: Date.now() });
}

/** Deleting a routine also removes it from the plan and clears its progress. */
export async function deleteRoutine(pid: string, routineId: string): Promise<void> {
  await db.transaction('rw', db.routines, db.schedule, db.progress, async () => {
    await db.routines.delete(routineId);
    await db.schedule.where({ profileId: pid }).filter((i) => i.routineId === routineId).delete();
    await db.progress.delete([pid, routineId]);
  });
}

// ---------- schedule ----------

export function useSchedule(pid: string): ScheduleItem[] | undefined {
  return useLiveQuery(() => db.schedule.where('profileId').equals(pid).sortBy('order'), [pid]);
}

/** Give a new profile the demo plan. Safe to call repeatedly (runs in one transaction). */
export async function ensureSchedule(pid: string): Promise<void> {
  await db.transaction('rw', db.schedule, async () => {
    if ((await db.schedule.where('profileId').equals(pid).count()) > 0) return;
    await db.schedule.bulkAdd(DEFAULT_DAY.map((routineId, order) => ({ id: uid(), profileId: pid, routineId, order, status: 'todo' as const })));
  });
}

async function replaceSchedule(pid: string, items: ScheduleItem[]): Promise<void> {
  await db.transaction('rw', db.schedule, async () => {
    await db.schedule.where('profileId').equals(pid).delete();
    await db.schedule.bulkAdd(items);
  });
}

export async function setStatus(itemId: string, status: ScheduleStatus): Promise<void> {
  await db.schedule.update(itemId, { status });
}

export async function addToPlan(pid: string, routineId: string): Promise<void> {
  const items = await db.schedule.where('profileId').equals(pid).toArray();
  const order = items.reduce((max, i) => Math.max(max, i.order), -1) + 1;
  await db.schedule.add({ id: uid(), profileId: pid, routineId, order, status: 'todo' });
}

export async function removeFromPlan(itemId: string): Promise<void> {
  await db.schedule.delete(itemId);
}

export async function movePlanItem(pid: string, itemId: string, dir: -1 | 1): Promise<void> {
  const items = await db.schedule.where('profileId').equals(pid).toArray();
  await replaceSchedule(pid, move(items, itemId, dir));
}

/** Replace a planned activity; the user sees a change card with the reason (MD-10). */
export async function changePlan(pid: string, fromId: string, toRoutineId: string, reason: Preset): Promise<void> {
  const items = await db.schedule.where('profileId').equals(pid).toArray();
  const to: ScheduleItem = { id: uid(), profileId: pid, routineId: toRoutineId, order: 0, status: 'todo' };
  const updated = insertAfter(items, fromId, to).map((i) =>
    i.id === fromId ? { ...i, replacedBy: to.id, changeReason: reason.label, changeReasonEmoji: reason.emoji, changeSeen: false } : i,
  );
  await replaceSchedule(pid, updated);
}

export async function acknowledgeChange(fromId: string): Promise<void> {
  await db.schedule.update(fromId, { changeSeen: true });
}

/** Everything back to "not started"; replaced items and saved progress are cleared. */
export async function startNewDay(pid: string): Promise<void> {
  const items = await db.schedule.where('profileId').equals(pid).toArray();
  const fresh = byOrder(items.filter((i) => !i.replacedBy)).map((i, order) => ({
    id: i.id,
    profileId: pid,
    routineId: i.routineId,
    order,
    status: 'todo' as const,
  }));
  await replaceSchedule(pid, fresh);
  await db.progress.where('profileId').equals(pid).delete();
}

// ---------- progress (MD-04) ----------

export async function getProgress(pid: string, routineId: string) {
  return db.progress.get([pid, routineId]);
}

export async function saveProgress(pid: string, routineId: string, stepIndex: number, paused: boolean): Promise<void> {
  await db.progress.put({ profileId: pid, routineId, stepIndex, paused, updatedAt: Date.now() });
}

export async function clearProgress(pid: string, routineId: string): Promise<void> {
  await db.progress.delete([pid, routineId]);
}
