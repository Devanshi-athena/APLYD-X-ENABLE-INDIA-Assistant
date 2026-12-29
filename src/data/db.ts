import Dexie, { type Table } from 'dexie';
import type { CustomSymbol, MissingWord } from '@/modules/myvoice/types';
import type { FirstThen, Routine, RoutineProgress, ScheduleItem } from '@/modules/myday/types';
import type { CareRecord } from '@/modules/devicecare/types';

export interface Profile {
  id: string;
  name: string;
  /** Synthetic demo profiles are recreated by "Reset demo". */
  demo: boolean;
  /** Optional PIN that locks editing (MV "edit lock", MD-06 setup). */
  editPin?: string;
  createdAt: number;
}

/** Local-only usability log for supervised test sessions (exported by hand). */
export interface TestEvent {
  id?: number;
  profileId: string;
  module: 'myvoice' | 'myday' | 'devicecare' | 'app';
  event: string;
  data?: Record<string, unknown>;
  at: number;
}

/**
 * All user data lives here, on the device. No server.
 * To add sync after funding: keep these tables and add a sync layer; do not
 * change the module code.
 * Schema changes: add a new this.version(n) block; never edit an old one.
 */
export class AppDB extends Dexie {
  profiles!: Table<Profile, string>;
  customSymbols!: Table<CustomSymbol, string>;
  missingWords!: Table<MissingWord, number>;
  routines!: Table<Routine, string>;
  schedule!: Table<ScheduleItem, string>;
  progress!: Table<RoutineProgress, [string, string]>;
  firstThen!: Table<FirstThen, string>;
  careHistory!: Table<CareRecord, number>;
  testLog!: Table<TestEvent, number>;

  constructor() {
    super('assist-pwa');
    this.version(1).stores({
      profiles: 'id',
      customSymbols: 'id, profileId, categoryId',
      missingWords: '++id, profileId',
      routines: 'id, profileId, source',
      schedule: 'id, profileId, order',
      progress: '[profileId+routineId], profileId',
      firstThen: 'profileId',
      careHistory: '++id, profileId, deviceId, at',
      testLog: '++id, profileId, module, at',
    });
  }
}

export const db = new AppDB();

export function logEvent(e: Omit<TestEvent, 'id' | 'at'>): void {
  void db.testLog.add({ ...e, at: Date.now() });
}
