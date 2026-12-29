import type { DeviceGuide } from '../types';
import type { Localized } from '@/core/i18n/types';

/** Returns a list of problems; empty = valid. Used by tests and CI. */
export function validateGuide(g: DeviceGuide): string[] {
  const errors: string[] = [];
  const where = g.meta?.id ?? '(no id)';
  const loc = (v: Localized | undefined, path: string) => {
    if (!v?.en?.trim()) errors.push(`${where}: ${path} missing English`);
    if (!v?.ta?.trim()) errors.push(`${where}: ${path} missing Tamil`);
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
  if (g.meta?.status === 'approved' && /placeholder/i.test(g.meta.reviewer?.name ?? ''))
    errors.push(`${where}: approved content cannot have a placeholder reviewer`);

  loc(g.device?.name, 'device.name');
  loc(g.emergency, 'emergency');
  g.usage?.forEach((u, i) => {
    loc(u.title, `usage[${i}].title`);
    u.steps.forEach((s, j) => loc(s, `usage[${i}].steps[${j}]`));
  });
  if (!g.dailyChecks?.length) errors.push(`${where}: no dailyChecks`);
  g.dailyChecks?.forEach((c, i) => {
    loc(c.text, `dailyChecks[${i}].text`);
    loc(c.howTo, `dailyChecks[${i}].howTo`);
  });
  if (!g.redFlags?.length) errors.push(`${where}: no redFlags`);
  g.redFlags?.forEach((r, i) => {
    loc(r.label, `redFlags[${i}].label`);
    loc(r.advice, `redFlags[${i}].advice`);
  });
  // DC-06: every service entry shows area, services, phone and last verified date
  g.services?.forEach((s, i) => {
    loc(s.name, `services[${i}].name`);
    loc(s.area, `services[${i}].area`);
    loc(s.services, `services[${i}].services`);
    if (!s.phone) errors.push(`${where}: services[${i}].phone missing`);
    date(s.lastVerified, `services[${i}].lastVerified`);
  });

  const ids = [...(g.dailyChecks ?? []), ...(g.redFlags ?? [])].map((x) => x.id);
  if (new Set(ids).size !== ids.length) errors.push(`${where}: duplicate check/red-flag ids`);
  return errors;
}
