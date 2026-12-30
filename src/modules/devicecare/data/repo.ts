import { useLiveQuery } from 'dexie-react-hooks';
import { db, logEvent } from '@/data/db';
import { uid } from '@/shared/media';
import type { CareRecord, CheckAnswer, HelpCase, OwnedDevice } from '../types';

/** All DeviceCare reads and writes. Screens never touch the database directly. */

export function useDevices(pid: string): OwnedDevice[] | undefined {
  return useLiveQuery(() => db.devices.where('profileId').equals(pid).sortBy('addedAt'), [pid]);
}

export function useDevice(id: string): OwnedDevice | null | undefined {
  return useLiveQuery(() => db.devices.get(id).then((d) => d ?? null), [id]);
}

/** The demo profile starts with one manual wheelchair (the pilot device). */
export async function ensureDevices(pid: string): Promise<void> {
  await db.transaction('rw', db.devices, async () => {
    if ((await db.devices.where('profileId').equals(pid).count()) > 0) return;
    await db.devices.add({ id: uid(), profileId: pid, typeId: 'manual-wheelchair', name: 'My wheelchair', addedAt: Date.now() });
  });
}

export async function addDevice(d: Omit<OwnedDevice, 'id' | 'addedAt'>): Promise<string> {
  const id = uid();
  await db.devices.add({ ...d, id, addedAt: Date.now() });
  logEvent({ profileId: d.profileId, module: 'devicecare', event: 'device-added', data: { type: d.typeId } });
  return id;
}

export async function updateDevice(id: string, patch: Partial<OwnedDevice>): Promise<void> {
  await db.devices.update(id, patch);
}

export async function removeDevice(id: string): Promise<void> {
  await db.transaction('rw', db.devices, db.careHistory, db.helpCases, async () => {
    await db.devices.delete(id);
    await db.careHistory.where('deviceId').equals(id).delete();
    await db.helpCases.where('deviceId').equals(id).delete();
  });
}

// ---------- checks (care history, DC-10) ----------

export function useRecords(deviceId: string): CareRecord[] | undefined {
  return useLiveQuery(() => db.careHistory.where('deviceId').equals(deviceId).reverse().sortBy('at'), [deviceId]);
}

export function useProfileRecords(pid: string): CareRecord[] | undefined {
  return useLiveQuery(() => db.careHistory.where('profileId').equals(pid).reverse().sortBy('at'), [pid]);
}

/** Saved after every answer, so an interrupted check is not lost. */
export async function saveCheck(record: CareRecord): Promise<number> {
  return db.careHistory.put(record);
}

export function newRecord(pid: string, deviceId: string, version: string): CareRecord {
  return { profileId: pid, deviceId, contentVersion: version, answers: {} as Record<string, CheckAnswer>, complete: false, at: Date.now() };
}

export async function deleteRecord(id: number): Promise<void> {
  await db.careHistory.delete(id);
}

// ---------- help cases ----------

export function useCases(pid: string): HelpCase[] | undefined {
  return useLiveQuery(() => db.helpCases.where('profileId').equals(pid).reverse().sortBy('createdAt'), [pid]);
}

export async function openCase(c: Omit<HelpCase, 'id' | 'status' | 'createdAt'>): Promise<number> {
  const id = await db.helpCases.add({ ...c, status: 'open', createdAt: Date.now() });
  logEvent({ profileId: c.profileId, module: 'devicecare', event: 'help-case', data: { flag: c.flagId, injured: c.injured } });
  return id;
}

export async function resolveCase(id: number): Promise<void> {
  await db.helpCases.update(id, { status: 'resolved', resolvedAt: Date.now() });
}

export async function deleteCase(id: number): Promise<void> {
  await db.helpCases.delete(id);
}

export async function logContentGap(pid: string, typeId: string, make?: string, note?: string): Promise<void> {
  await db.contentGaps.add({ profileId: pid, typeId, make, note, at: Date.now() });
  logEvent({ profileId: pid, module: 'devicecare', event: 'content-gap', data: { type: typeId } });
}
