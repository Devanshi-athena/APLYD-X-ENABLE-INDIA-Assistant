import { lazy, type ComponentType, type LazyExoticComponent } from 'react';
import { Accessibility, CalendarCheck, MessageSquareText, type LucideIcon } from 'lucide-react';
import type { StringKey } from '@/core/i18n/strings';

/**
 * The three modules. Each is self-contained under src/modules/<id> and loaded
 * on demand. A module gives the app its screens and one card for the Home
 * dashboard. To split a module into its own app later, move its folder plus
 * src/core and src/shared into a new project; nothing else depends on it.
 */
export interface ModuleDef {
  id: 'myvoice' | 'myday' | 'devicecare';
  name: string;
  tagKey: StringKey;
  Icon: LucideIcon;
  Component: LazyExoticComponent<ComponentType>;
  HomeCard: LazyExoticComponent<ComponentType>;
}

export const modules: ModuleDef[] = [
  {
    id: 'myvoice',
    name: 'MyVoice',
    tagKey: 'myvoiceTag',
    Icon: MessageSquareText,
    Component: lazy(() => import('./myvoice/MyVoiceApp')),
    HomeCard: lazy(() => import('./myvoice/HomeCard')),
  },
  {
    id: 'myday',
    name: 'MyDay',
    tagKey: 'mydayTag',
    Icon: CalendarCheck,
    Component: lazy(() => import('./myday/MyDayApp')),
    HomeCard: lazy(() => import('./myday/HomeCard')),
  },
  {
    id: 'devicecare',
    name: 'DeviceCare',
    tagKey: 'devicecareTag',
    Icon: Accessibility,
    Component: lazy(() => import('./devicecare/DeviceCareApp')),
    HomeCard: lazy(() => import('./devicecare/HomeCard')),
  },
];
