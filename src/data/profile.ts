import { useLiveQuery } from 'dexie-react-hooks';
import { db, type Profile } from './db';

export function useProfile(pid: string): Profile | null | undefined {
  return useLiveQuery(() => db.profiles.get(pid).then((p) => p ?? null), [pid]);
}

export async function renameProfile(pid: string, name: string): Promise<void> {
  await db.profiles.update(pid, { name: name.trim() || 'Demo user' });
}
