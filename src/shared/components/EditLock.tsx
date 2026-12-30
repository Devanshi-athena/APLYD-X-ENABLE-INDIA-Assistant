import { useState, type ReactNode } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { LockKeyhole } from 'lucide-react';
import { useSettings } from '@/core/settings/SettingsContext';
import { db } from '@/data/db';

/**
 * Helper-only screens sit behind the profile's optional PIN. One unlock
 * lasts 15 minutes across modules. This prevents accidental changes; it is
 * not security (the PIN is stored on the device).
 */
const UNLOCK_MS = 15 * 60_000;
let unlockedUntil = 0;

export function markEditUnlocked(): void {
  unlockedUntil = Date.now() + UNLOCK_MS;
}

export function EditLock({ children }: { children: ReactNode }) {
  const { t, settings } = useSettings();
  const pid = settings.activeProfileId;
  const profile = useLiveQuery(() => db.profiles.get(pid).then((p) => p ?? null), [pid]);
  const [value, setValue] = useState('');
  const [wrong, setWrong] = useState(false);
  const [, rerender] = useState(0);

  if (profile === undefined) return null;
  if (!profile?.editPin || Date.now() < unlockedUntil) return <>{children}</>;

  return (
    <main className="page page--narrow">
      <form
        className="card card--lg stack center"
        style={{ alignItems: 'center' }}
        onSubmit={(e) => {
          e.preventDefault();
          if (value === profile.editPin) {
            markEditUnlocked();
            rerender((n) => n + 1);
          } else {
            setWrong(true);
            setValue('');
          }
        }}
      >
        <span className="list__icon" aria-hidden="true">
          <LockKeyhole />
        </span>
        <h2 className="h2">{t('pinLocked')}</h2>
        <label htmlFor="pin" className="field__label">
          {t('pinEnter')}
        </label>
        <input
          id="pin"
          className="input input--pin center"
          type="password"
          inputMode="numeric"
          autoComplete="off"
          autoFocus
          value={value}
          onChange={(e) => setValue(e.target.value.replace(/\D/g, '').slice(0, 8))}
          aria-invalid={wrong}
          aria-describedby={wrong ? 'pin-error' : undefined}
        />
        {wrong && (
          <p id="pin-error" className="error" role="alert">
            {t('pinWrong')}
          </p>
        )}
        <button type="submit" data-scan className="btn btn--primary">
          {t('unlock')}
        </button>
      </form>
    </main>
  );
}
