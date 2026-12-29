import { useSettings } from '@/core/settings/SettingsContext';

/** Shown on every screen while the app uses demo / unapproved content. */
export function DemoBanner() {
  const { t } = useSettings();
  return (
    <p className="demo-banner" role="note">
      {t('demoBanner')}
    </p>
  );
}
