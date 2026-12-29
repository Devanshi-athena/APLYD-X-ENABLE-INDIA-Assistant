import type { DeviceGuide } from '../types';
import manualWheelchair from './manual-wheelchair.json';

/**
 * Content packs. Each is a versioned JSON file reviewed through git (pull
 * request = review). Adding a device = adding a file here after a qualified
 * professional approves it. Withdrawn guides are removed on the next deploy
 * and the service worker update removes them from phones (DC-11).
 */
export const guides: DeviceGuide[] = [manualWheelchair as DeviceGuide];

export function isExpired(guide: DeviceGuide, now = new Date()): boolean {
  return new Date(guide.meta.reviewBy) < now;
}
