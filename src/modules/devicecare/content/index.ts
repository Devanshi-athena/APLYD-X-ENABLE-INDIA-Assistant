import type { DeviceGuide, DeviceType, ServiceContact } from '../types';
import manualWheelchair from './manual-wheelchair.json';

/**
 * Content packs. Each is a versioned JSON file reviewed through git (pull
 * request = review). Adding a device = adding a file here after a qualified
 * professional approves it. Withdrawn guides are removed on the next deploy
 * and the service worker update removes them from phones (DC-11).
 */
export const guides: DeviceGuide[] = [manualWheelchair as DeviceGuide];

/** Device types offered by picture and name (DC-01). Only some have an approved guide. */
export const DEVICE_TYPES: DeviceType[] = [
  { id: 'manual-wheelchair', name: { en: 'Manual wheelchair' }, symbol: 'wheelchair' },
  { id: 'power-wheelchair', name: { en: 'Power wheelchair' }, symbol: 'wheelchair' },
  { id: 'walking-frame', name: { en: 'Walking frame' }, symbol: 'walking-frame' },
  { id: 'walking-stick', name: { en: 'Walking stick or crutches' }, symbol: 'walking-stick' },
  { id: 'hearing-aid', name: { en: 'Hearing aid' }, symbol: 'hearing-aid' },
  { id: 'prosthesis', name: { en: 'Artificial limb (prosthesis)' }, symbol: 'leg' },
  { id: 'orthosis', name: { en: 'Brace or splint (orthosis)' }, symbol: 'foot' },
  { id: 'other', name: { en: 'My device is not listed' }, symbol: 'what' },
];

export function deviceType(id: string): DeviceType {
  return DEVICE_TYPES.find((d) => d.id === id) ?? DEVICE_TYPES[DEVICE_TYPES.length - 1];
}

export type GuideState = 'ok' | 'none' | 'expired' | 'withdrawn';

/**
 * Which guide may be shown for a device type. Never substitutes another
 * model's guide (DC-09); expired or withdrawn guides are not shown (DC-11).
 */
export function guideFor(typeId: string, now = new Date()): { guide?: DeviceGuide; state: GuideState } {
  const guide = guides.find((g) => g.deviceType === typeId);
  if (!guide) return { state: 'none' };
  if (guide.meta.status === 'withdrawn') return { state: 'withdrawn' };
  if (isExpired(guide, now)) return { state: 'expired' };
  return { guide, state: 'ok' };
}

export function isExpired(guide: DeviceGuide, now = new Date()): boolean {
  return new Date(`${guide.meta.reviewBy}T23:59:59`) < now;
}

/** Every service contact we ship, for any device type. */
export function servicesFor(typeId: string): ServiceContact[] {
  const all = new Map<string, ServiceContact>();
  for (const g of guides) for (const s of g.services) all.set(s.id, s);
  return [...all.values()].filter((s) => s.devices.includes('*') || s.devices.includes(typeId));
}

/** Contacts not re-verified for this long are flagged as possibly out of date. */
export const STALE_DAYS = 180;

export function isStale(s: ServiceContact, now = new Date()): boolean {
  return (now.getTime() - new Date(s.lastVerified).getTime()) / 86_400_000 > STALE_DAYS;
}

/** Emergency number shown on every DeviceCare screen, even without a guide. */
export const EMERGENCY_PHONE = '112';
