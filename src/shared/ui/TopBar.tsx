import type { ReactNode } from 'react';
import { useNavigate } from 'react-router';
import { ArrowLeft, WifiOff } from 'lucide-react';
import { useSettings } from '@/core/settings/SettingsContext';
import { useOnline } from '../useOnline';

interface Props {
  title: ReactNode;
  sub?: ReactNode;
  /** true = history back; a string = go to that path. */
  back?: boolean | string;
  actions?: ReactNode;
}

export function TopBar({ title, sub, back, actions }: Props) {
  const { t } = useSettings();
  const navigate = useNavigate();
  const online = useOnline();
  return (
    <header className="topbar">
      {back && (
        <button
          type="button"
          data-scan
          className="icon-btn"
          aria-label={t('back')}
          onClick={() => (typeof back === 'string' ? navigate(back) : history.length > 1 ? navigate(-1) : navigate('/'))}
        >
          <ArrowLeft />
        </button>
      )}
      <div className="topbar__title">
        <h1>{title}</h1>
        {sub && <span className="topbar__sub">{sub}</span>}
      </div>
      {!online && (
        <span className="badge" role="status" title={t('offline')}>
          <WifiOff /> <span className="sr-only">{t('offline')}</span>
        </span>
      )}
      {actions && <div className="topbar__actions">{actions}</div>}
    </header>
  );
}
