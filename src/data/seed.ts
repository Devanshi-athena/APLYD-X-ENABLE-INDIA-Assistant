import { db } from './db';

/** Make sure the active profile exists (the synthetic demo profile on first run). */
export async function ensureProfile(id: string): Promise<void> {
  if (await db.profiles.get(id)) return;
  await db.profiles.put({ id, name: id === 'demo' ? 'Demo user' : id, demo: id === 'demo', createdAt: Date.now() });
}
