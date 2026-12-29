import type { ReactNode } from 'react';
import { useSettings } from '@/core/settings/SettingsContext';
import { AppHeader } from './AppHeader';
import type { Localized } from '@/core/i18n/types';

/** Temporary screen used while a module is being built. */
export function ModulePlaceholder({
  title,
  tagline,
  accent,
  children,
}: {
  title: Localized;
  tagline: string;
  accent: string;
  children?: ReactNode;
}) {
  const { L, t } = useSettings();
  return (
    <>
      <AppHeader title={L(title)} accent={accent} />
      <main className="page">
        <p className="lead">{tagline}</p>
        <p className="muted">{t('comingNext')}</p>
        {children}
      </main>
    </>
  );
}
