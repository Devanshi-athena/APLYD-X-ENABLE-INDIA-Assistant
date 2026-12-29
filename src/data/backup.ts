import { db } from './db';
import { kv } from '@/core/storage/kv';
import { platform } from '@/core/platform';

/**
 * Backup = one JSON file the user keeps (MyVoice "Backup and restore").
 * Blobs (photos, recordings) are stored as data URLs inside the file.
 */
const FORMAT = 'assist-backup';
const FORMAT_VERSION = 1;

async function blobToDataUrl(b: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(r.result as string);
    r.onerror = reject;
    r.readAsDataURL(b);
  });
}

async function dataUrlToBlob(url: string): Promise<Blob> {
  return (await fetch(url)).blob();
}

async function walk(value: unknown, fn: (v: unknown) => Promise<unknown> | unknown): Promise<unknown> {
  const replaced = await fn(value);
  if (replaced !== value) return replaced;
  if (Array.isArray(value)) return Promise.all(value.map((v) => walk(v, fn)));
  if (value && typeof value === 'object') {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value)) out[k] = await walk(v, fn);
    return out;
  }
  return value;
}

export async function exportBackup(): Promise<void> {
  const tables: Record<string, unknown> = {};
  for (const table of db.tables) {
    if (table.name === 'testLog') continue; // test logs are exported separately
    tables[table.name] = await walk(await table.toArray(), async (v) =>
      v instanceof Blob ? { __blob: await blobToDataUrl(v) } : v,
    );
  }
  const file = { format: FORMAT, version: FORMAT_VERSION, createdAt: new Date().toISOString(), settings: kv.dump(), tables };
  const name = `assist-backup-${new Date().toISOString().slice(0, 10)}.json`;
  platform.saveFile(name, new Blob([JSON.stringify(file)], { type: 'application/json' }));
}

export async function importBackup(file: File): Promise<void> {
  const parsed = JSON.parse(await file.text());
  if (parsed?.format !== FORMAT) throw new Error('This is not an Assist backup file.');
  await db.transaction('rw', db.tables, async () => {
    for (const table of db.tables) {
      const rows = parsed.tables?.[table.name];
      if (!Array.isArray(rows)) continue;
      const restored = await walk(rows, async (v) =>
        v && typeof v === 'object' && '__blob' in v ? dataUrlToBlob((v as { __blob: string }).__blob) : v,
      );
      await table.clear();
      await table.bulkAdd(restored as never[]);
    }
  });
  kv.restore(parsed.settings ?? {});
}

/** Export the local usability log as CSV for supervised test sessions. */
export async function exportTestLog(): Promise<void> {
  const rows = await db.testLog.toArray();
  const csv = [
    'at,profileId,module,event,data',
    ...rows.map((r) =>
      [new Date(r.at).toISOString(), r.profileId, r.module, r.event, JSON.stringify(r.data ?? {}).replaceAll('"', '""')]
        .map((c) => `"${c}"`)
        .join(','),
    ),
  ].join('\n');
  platform.saveFile(`assist-testlog-${Date.now()}.csv`, new Blob([csv], { type: 'text/csv' }));
}

export async function resetAll(): Promise<void> {
  await db.delete();
  kv.clear();
}
