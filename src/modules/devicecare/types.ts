import type { Localized } from '@/core/i18n/types';

/** Parts that can be highlighted on the wheelchair diagram. */
export type WheelchairPart = 'tyres' | 'handrims' | 'brakes' | 'castors' | 'seat' | 'cushion' | 'backrest' | 'frame' | 'footrests' | 'armrests' | 'handles';

/**
 * Every guide carries who approved it, which version, and until when (DC-02).
 * status "demo" = prototype placeholder; "withdrawn" = never shown (DC-11).
 */
export interface ContentMeta {
  id: string;
  version: string;
  status: 'demo' | 'approved' | 'withdrawn';
  reviewer: { name: string; role: string };
  approvedOn: string; // ISO date
  reviewBy: string; // ISO date; after this the guide is treated as expired (DC-11)
  source: string;
}

export interface GuideStep {
  text: Localized;
  part?: WheelchairPart;
  symbol?: string;
}

export interface UsageTopic {
  id: string;
  title: Localized;
  symbol?: string;
  part?: WheelchairPart;
  steps: GuideStep[];
}

export interface CareCheck {
  id: string;
  title: Localized;
  howTo: Localized;
  /** What "OK" looks like, so the user knows what normal is. */
  ok: Localized;
  part: WheelchairPart;
  /** Red flag opened when the answer is "Not OK" or "Not sure" (DC-03). */
  flagId: string;
}

export interface RedFlag {
  id: string;
  label: Localized;
  symbol?: string;
  part?: WheelchairPart;
  /** Stop using the device until it is checked. */
  stopUsing: boolean;
  /** Approved interim safety advice. Never repair instructions. */
  advice: Localized[];
}

export interface ServiceContact {
  id: string;
  name: Localized;
  area: Localized;
  services: Localized;
  phone: string;
  /** Device types served; '*' = all. */
  devices: string[];
  lastVerified: string; // ISO date (DC-06)
  placeholder: boolean;
}

export interface DeviceGuide {
  meta: ContentMeta;
  deviceType: string;
  usage: UsageTopic[];
  dailyChecks: CareCheck[];
  redFlags: RedFlag[];
  emergency: { text: Localized; phone: string };
  services: ServiceContact[];
}

/** Device types the user can pick by picture and name (DC-01). */
export interface DeviceType {
  id: string;
  name: Localized;
  symbol: string;
}

export type CheckAnswer = 'ok' | 'not-ok' | 'not-sure';

/** A device the user owns. Several per user are allowed. */
export interface OwnedDevice {
  id: string;
  profileId: string;
  typeId: string;
  name: string;
  make?: string;
  model?: string;
  photo?: Blob;
  addedAt: number;
}

/** A daily check. Stored on device only; the user can share or delete it (DC-10). */
export interface CareRecord {
  id?: number;
  profileId: string;
  deviceId: string;
  contentVersion: string;
  answers: Record<string, CheckAnswer>;
  complete: boolean;
  at: number;
}

/** A reported problem, followed up until it is fixed. */
export interface HelpCase {
  id?: number;
  profileId: string;
  deviceId: string;
  flagId: string | null;
  note?: string;
  injured: boolean;
  status: 'open' | 'resolved';
  createdAt: number;
  resolvedAt?: number;
}

/** "My device is not listed" / no approved guide: logged for the content team. */
export interface ContentGap {
  id?: number;
  profileId: string;
  typeId: string;
  make?: string;
  note?: string;
  at: number;
}
