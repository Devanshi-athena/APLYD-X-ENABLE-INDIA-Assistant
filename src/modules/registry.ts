import { lazy, type ComponentType, type LazyExoticComponent } from 'react';
import type { StringKey } from '@/core/i18n/strings';

/**
 * The three modules. Each is self-contained under src/modules/<id> and loaded
 * on demand. To split a module into its own app later, move its folder plus
 * src/core and src/shared into a new project; nothing else depends on it.
 */
export interface ModuleDef {
  id: 'myvoice' | 'myday' | 'devicecare';
  name: string;
  tagKey: StringKey;
  icon: string;
  accent: string;
  Component: LazyExoticComponent<ComponentType>;
}

export const modules: ModuleDef[] = [
  {
    id: 'myvoice',
    name: 'MyVoice',
    tagKey: 'myvoiceTag',
    icon: '🔊',
    accent: 'var(--myvoice)',
    Component: lazy(() => import('./myvoice/MyVoiceApp')),
  },
  {
    id: 'myday',
    name: 'MyDay',
    tagKey: 'mydayTag',
    icon: '🕒',
    accent: 'var(--myday)',
    Component: lazy(() => import('./myday/MyDayApp')),
  },
  {
    id: 'devicecare',
    name: 'DeviceCare',
    tagKey: 'devicecareTag',
    icon: '🦽',
    accent: 'var(--devicecare)',
    Component: lazy(() => import('./devicecare/DeviceCareApp')),
  },
];
