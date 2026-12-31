import { Suspense } from 'react';
import { Link } from 'react-router';
import { ChevronRight } from 'lucide-react';
import { useSettings } from '@/core/settings/SettingsContext';
import { useProfile } from '@/data/profile';
import { modules } from '@/modules/registry';

function greeting(h: number) {
  return h < 12 ? 'goodMorning' : h < 17 ? 'goodAfternoon' : 'goodEvening';
}

/** Dashboard: what matters today from each module, then the modules themselves. */
export function HomePage() {
  const { t, settings } = useSettings();
  const profile = useProfile(settings.activeProfileId);
  const now = new Date();
  const name = profile?.name && profile.name !== 'Demo user' ? profile.name : '';

  return (
    <main className="page">
      <header className="hello">
        <div className="grow">
          <h1 className="h1">
            {t(greeting(now.getHours()))}
            {name && `, ${name}`}
          </h1>
          <p className="hello__date">
            {now.toLocaleDateString(settings.lang === 'ta' ? 'ta-IN' : 'en-IN', { weekday: 'long', day: 'numeric', month: 'long' })}
          </p>
        </div>
        <span className="pill-demo" title={t('demoNote')}>
          {t('demo')}
        </span>
        <Link to="/settings" data-scan className="hello__avatar" aria-label={t('settings')}>
          {(name || 'A').slice(0, 1).toUpperCase()}
        </Link>
      </header>

      <div className="home-cards">
        {modules.map((m) => (
          <div key={m.id} className={`module module--${m.id}`}>
            <Suspense fallback={<div className="card" style={{ minHeight: '8rem' }} aria-busy="true" />}>
              <m.HomeCard />
            </Suspense>
          </div>
        ))}
      </div>

      <section className="section" aria-labelledby="apps-title">
        <h2 id="apps-title" className="section__title">
          {t('yourApps')}
        </h2>
        <ul className="list">
          {modules.map((m) => (
            <li key={m.id}>
              <Link to={`/${m.id}`} data-scan className={`list__item module--${m.id}`}>
                <span className="module-tile__icon" aria-hidden="true">
                  <m.Icon />
                </span>
                <span className="list__body">
                  <span className="list__title">{m.name}</span>
                  <span className="list__sub">{t(m.tagKey)}</span>
                </span>
                <ChevronRight className="list__chev" aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>
      </section>
      <p className="credit">{t('demoNote')}</p>
    </main>
  );
}
