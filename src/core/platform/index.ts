import { webPlatform } from './web';
import type { Platform } from './types';

// Single switch point for a future native (Capacitor) build.
export const platform: Platform = webPlatform;
export type { Platform };
