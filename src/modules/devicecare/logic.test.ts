import { describe, expect, it } from 'vitest';
import { checkStatus, faultSummary, needsHelp, recordLine } from './logic';
import { guides } from './content';
import type { CareRecord, OwnedDevice } from './types';

const guide = guides[0];
const rec = (answers: CareRecord['answers'], at: number): CareRecord => ({ profileId: 'p', deviceId: 'd', contentVersion: '1', answers, complete: true, at });
const NOW = new Date('2027-01-10T15:00:00').getTime();

describe('DeviceCare logic', () => {
  it('"Not OK" and "Not sure" both need help (DC-03)', () => {
    expect(needsHelp('ok')).toBe(false);
    expect(needsHelp('not-ok')).toBe(true);
    expect(needsHelp('not-sure')).toBe(true);
  });

  it('check status: due, ok today, or problems today', () => {
    const yesterday = NOW - 24 * 3600_000;
    expect(checkStatus([rec({ tyres: 'ok' }, yesterday)], NOW).kind).toBe('due');
    expect(checkStatus([rec({ tyres: 'ok', brakes: 'ok' }, NOW - 3600_000)], NOW).kind).toBe('ok');
    const s = checkStatus([rec({ tyres: 'ok', brakes: 'not-sure' }, NOW - 3600_000)], NOW);
    expect(s).toMatchObject({ kind: 'problem', problems: 1 });
  });

  it('fault summary names device, problem and last check', () => {
    const device: OwnedDevice = { id: 'd', profileId: 'p', typeId: 'manual-wheelchair', name: 'My chair', make: 'Brand', model: 'X1', addedAt: 0 };
    const text = faultSummary({ device, typeName: 'Manual wheelchair', flag: guide.redFlags[0], lastCheck: rec({ brakes: 'not-ok' }, NOW), guide });
    expect(text).toContain('Manual wheelchair, Brand X1');
    expect(text).toContain(guide.redFlags[0].label.en);
    expect(text).toContain('needs attention: Brakes');
  });

  it('history line says all OK when nothing failed', () => {
    expect(recordLine(rec({ tyres: 'ok' }, NOW), guide)).toContain('all OK');
  });
});
