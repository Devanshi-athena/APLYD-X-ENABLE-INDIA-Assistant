import type { CareRecord, CheckAnswer, DeviceGuide, HelpCase, OwnedDevice, RedFlag } from './types';

/** Pure DeviceCare logic, unit-tested. */

/** "Not OK" and "Not sure" both open Get help (DC-03). */
export function needsHelp(answer: CheckAnswer): boolean {
  return answer !== 'ok';
}

export function startOfDay(t: number): number {
  const d = new Date(t);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}

export type CheckStatus = { kind: 'due' } | { kind: 'ok'; at: number } | { kind: 'problem'; at: number; problems: number };

/** Daily check status for the device: done today, problems found, or due. */
export function checkStatus(records: CareRecord[], now = Date.now()): CheckStatus {
  const today = records.filter((r) => r.at >= startOfDay(now)).sort((a, b) => b.at - a.at)[0];
  if (!today) return { kind: 'due' };
  const problems = Object.values(today.answers).filter(needsHelp).length;
  return problems ? { kind: 'problem', at: today.at, problems } : { kind: 'ok', at: today.at };
}

export function findFlag(guide: DeviceGuide | undefined, flagId: string | null): RedFlag | undefined {
  return guide?.redFlags.find((f) => f.id === flagId);
}

const fmt = (t: number) => new Date(t).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

/** Fault summary the user can share with a servicer. Contains only what the user chose to send. */
export function faultSummary(opts: { device: OwnedDevice; typeName: string; flag?: RedFlag; helpCase?: HelpCase; lastCheck?: CareRecord; guide?: DeviceGuide }): string {
  const { device, typeName, flag, helpCase, lastCheck, guide } = opts;
  const lines = ['Assistive device problem report', `Device: ${typeName}${device.make ? `, ${device.make}` : ''}${device.model ? ` ${device.model}` : ''}`];
  if (flag) lines.push(`Problem: ${flag.label.en}`);
  if (helpCase?.note) lines.push(`Details: ${helpCase.note}`);
  if (helpCase) lines.push(`Reported: ${fmt(helpCase.createdAt)}`);
  if (lastCheck && guide) {
    const notOk = guide.dailyChecks.filter((c) => lastCheck.answers[c.id] && lastCheck.answers[c.id] !== 'ok');
    lines.push(`Last daily check: ${fmt(lastCheck.at)}${notOk.length ? ` (needs attention: ${notOk.map((c) => c.title.en).join(', ')})` : ' (all OK)'}`);
  }
  lines.push('Please call back to arrange a check.');
  return lines.join('\n');
}

/** A check record as one line for sharing care history. */
export function recordLine(r: CareRecord, guide?: DeviceGuide): string {
  const notOk = Object.entries(r.answers).filter(([, a]) => a !== 'ok');
  const names = notOk.map(([id]) => guide?.dailyChecks.find((c) => c.id === id)?.title.en ?? id);
  return `${fmt(r.at)}: daily check ${notOk.length ? `– needs attention: ${names.join(', ')}` : '– all OK'}`;
}

export function caseLine(c: HelpCase, guide?: DeviceGuide): string {
  const flag = findFlag(guide, c.flagId);
  return `${fmt(c.createdAt)}: problem reported – ${flag?.label.en ?? c.note ?? 'not specified'} (${c.status === 'open' ? 'open' : `fixed ${c.resolvedAt ? fmt(c.resolvedAt) : ''}`.trim()})`;
}
