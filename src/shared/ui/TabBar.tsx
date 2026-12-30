import { NavLink, useLocation } from 'react-router';
import { Home, MessageSquareText, CalendarCheck, Accessibility, Settings } from 'lucide-react';
import { useSettings } from '@/core/settings/SettingsContext';

const TABS = [
  { to: '/', label: 'home', Icon: Home, accent: 'var(--brand)', end: true },
  { to: '/myvoice', label: 'MyVoice', Icon: MessageSquareText, accent: 'var(--myvoice)' },
  { to: '/myday', label: 'MyDay', Icon: CalendarCheck, accent: 'var(--myday)' },
  { to: '/devicecare', label: 'DeviceCare', Icon: Accessibility, accent: 'var(--devicecare)' },
  { to: '/settings', label: 'settings', Icon: Settings, accent: 'var(--brand)' },
] as const;

/** Screens that take the whole screen (no tab bar): routine player, first-run setup. */
export function useImmersive(): boolean {
  const { pathname } = useLocation();
  return /^\/myday\/play\//.test(pathname) || pathname.startsWith('/welcome') || /^\/devicecare\/(check|help)/.test(pathname);
}

export function TabBar() {
  const { t } = useSettings();
  return (
    <nav className="tabbar" aria-label={t('mainMenu')}>
      {TABS.map(({ to, label, Icon, accent, ...rest }) => (
        <NavLink key={to} to={to} data-scan className="tabbar__item" style={{ ['--tab-accent' as string]: accent }} end={'end' in rest}>
          <span className="tabbar__icon" aria-hidden="true">
            <Icon />
          </span>
          <span className="tabbar__label">{label === 'home' || label === 'settings' ? t(label) : label}</span>
        </NavLink>
      ))}
    </nav>
  );
}
