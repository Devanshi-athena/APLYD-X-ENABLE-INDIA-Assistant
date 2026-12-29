import { Link } from 'react-router';
import { useSettings } from '@/core/settings/SettingsContext';
import { AppHeader } from '@/shared/components/AppHeader';
import { modules } from '@/modules/registry';

export function HomePage() {
  const { t } = useSettings();
  return (
    <>
      <AppHeader title={t('appName')} back={false} />
      <main className="page">
        <nav className="tiles" aria-label={t('home')}>
          {modules.map((m) => (
            <Link key={m.id} to={`/${m.id}`} data-scan className="tile" style={{ background: m.accent }}>
              <span className="tile__icon" aria-hidden="true">
                {m.icon}
              </span>
              <span className="tile__title">{m.name}</span>
              <span className="tile__tag">{t(m.tagKey)}</span>
            </Link>
          ))}
        </nav>
      </main>
    </>
  );
}
