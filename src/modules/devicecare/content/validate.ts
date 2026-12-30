import type { DeviceGuide } from '../types';
import type { Localized } from '@/core/i18n/types';
import { ENABLED_LANGS } from '@/config';
import { DEVICE_TYPES } from './index';

/** Returns a list of problems; empty = valid. Run by the tests in CI. */
export function validateGuide(g: DeviceGuide): string[] {
  const errors: string[] = [];
  const where = g.meta?.id ?? '(no id)';
  // Every language switched on in the app must be present.
  const loc = (v: Localized | undefined, path: string) => {
    for (const lang of ENABLED_LANGS) if (!v?.[lang]?.trim()) errors.push(`${where}: ${path} missing ${lang}`);
  };
  const date = (v: string, path: string) => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(v ?? '') || isNaN(Date.parse(v))) errors.push(`${where}: ${path} is not a date`);
  };

  // DC-02: every guide traces to reviewer, version and review date
  if (!g.meta?.version) errors.push(`${where}: meta.version missing`);
  if (!['demo', 'approved', 'withdrawn'].includes(g.meta?.status)) errors.push(`${where}: meta.status invalid`);
  if (!g.meta?.reviewer?.name || !g.meta?.reviewer?.role) errors.push(`${where}: meta.reviewer incomplete`);
  date(g.meta?.approvedOn, 'meta.approvedOn');
  date(g.meta?.reviewBy, 'meta.reviewBy');
  if (g.meta?.status === 'approved' && /placeholder/i.test(g.meta.reviewer?.name ?? '')) errors.push(`${where}: approved content cannot have a placeholder reviewer`);
  if (!DEVICE_TYPES.some((d) => d.id === g.deviceType)) errors.push(`${where}: unknown deviceType`);

  loc(g.emergency?.text, 'emergency.text');
  if (!g.emergency?.phone) errors.push(`${where}: emergency.phone missing`);
  g.usage?.forEach((u, i) => {
    loc(u.title, `usage[${i}].title`);
    u.steps.forEach((s, j) => loc(s.text, `usage[${i}].steps[${j}]`));
  });

  const flagIds = new Set(g.redFlags?.map((r) => r.id));
  if (!g.dailyChecks?.length) errors.push(`${where}: no dailyChecks`);
  g.dailyChecks?.forEach((c, i) => {
    loc(c.title, `dailyChecks[${i}].title`);
    loc(c.howTo, `dailyChecks[${i}].howTo`);
    loc(c.ok, `dailyChecks[${i}].ok`);
    // DC-03: every "Not OK / Not sure" must lead to approved advice
    if (!flagIds.has(c.flagId)) errors.push(`${where}: dailyChecks[${i}] routes to unknown red flag ${c.flagId}`);
  });
  if (!g.redFlags?.length) errors.push(`${where}: no redFlags`);
  g.redFlags?.forEach((r, i) => {
    loc(r.label, `redFlags[${i}].label`);
    if (!r.advice?.length) errors.push(`${where}: redFlags[${i}] has no advice`);
    r.advice?.forEach((a, j) => loc(a, `redFlags[${i}].advice[${j}]`));
  });

  // DC-06: every service entry shows area, services, phone and last verified date
  if (!g.services?.length) errors.push(`${where}: no services`);
  g.services?.forEach((s, i) => {
    loc(s.name, `services[${i}].name`);
    loc(s.area, `services[${i}].area`);
    loc(s.services, `services[${i}].services`);
    if (!s.phone) errors.push(`${where}: services[${i}].phone missing`);
    if (!s.devices?.length) errors.push(`${where}: services[${i}].devices missing`);
    date(s.lastVerified, `services[${i}].lastVerified`);
  });

  const ids = [...(g.dailyChecks ?? []), ...(g.redFlags ?? [])].map((x) => x.id);
  if (new Set(ids).size !== ids.length) errors.push(`${where}: duplicate check/red-flag ids`);
  return errors;
}
