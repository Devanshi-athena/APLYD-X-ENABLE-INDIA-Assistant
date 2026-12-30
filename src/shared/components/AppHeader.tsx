import { Link, useNavigate } from 'react-router';
import { useSettings } from '@/core/settings/SettingsContext';
import { useOnline } from '../useOnline';
import { isMultilingual } from '@/config';

interface Props {
  title: string;
  /** Show a back button (all screens except Home). */
  back?: boolean;
  accent?: string;
}

export function AppHeader({ title, back = true, accent }: Props) {
  const { t, settings, update } = useSettings();
  const navigate = useNavigate();
  const online = useOnline();

  return (
    <header className="app-header" style={accent ? { background: accent } : undefined}>
      {back && (
        <button type="button" data-scan className="header-btn" onClick={() => navigate(-1)}>
          ← {t('back')}
        </button>
      )}
      <h1 className="app-header__title">{title}</h1>
      {!online && (
        <span className="offline-pill" role="status">
          {t('offline')}
        </span>
      )}
      {isMultilingual && (
        <button
          type="button"
          data-scan
          className="header-btn"
          aria-label={`${t('language')}: ${settings.lang === 'en' ? 'English' : 'தமிழ்'}`}
          onClick={() => update({ lang: settings.lang === 'en' ? 'ta' : 'en' })}
        >
          {settings.lang === 'en' ? 'தமிழ்' : 'English'}
        </button>
      )}
      <Link to="/settings" data-scan className="header-btn">
        ⚙ <span className="sr-only-sm">{t('settings')}</span>
      </Link>
    </header>
  );
}
