import type { Localized } from '@/core/i18n/types';

/**
 * Every guide carries who approved it, which version, and until when (DC-02).
 * status "demo" = prototype placeholder, must show the demo banner.
 */
export interface ContentMeta {
  id: string;
  version: string;
  status: 'demo' | 'approved' | 'withdrawn';
  reviewer: { name: string; role: string };
  approvedOn: string; // ISO date
  reviewBy: string; // ISO date; expired content is flagged (DC-11)
}

export interface CareCheck {
  id: string;
  text: Localized;
  howTo: Localized;
  emoji?: string;
  image?: string;
}

export interface RedFlag {
  id: string;
  label: Localized;
  /** Approved interim safety advice. Never repair instructions. */
  advice: Localized;
  emoji?: string;
}

export interface ServiceContact {
  id: string;
  name: Localized;
  area: Localized;
  services: Localized;
  phone: string;
  lastVerified: string; // ISO date (DC-06)
  placeholder: boolean;
}

export interface DeviceGuide {
  meta: ContentMeta;
  device: { id: string; name: Localized; emoji?: string };
  usage: { id: string; title: Localized; steps: Localized[] }[];
  dailyChecks: CareCheck[];
  redFlags: RedFlag[];
  emergency: Localized;
  services: ServiceContact[];
}

export type CheckAnswer = 'ok' | 'not-ok' | 'not-sure';

/** Stored on device only; user can delete (DC-10). */
export interface CareRecord {
  id?: number;
  profileId: string;
  deviceId: string;
  contentVersion: string;
  answers: Record<string, CheckAnswer>;
  at: number;
}
