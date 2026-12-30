import { useState, type ReactNode } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { useSettings } from '@/core/settings/SettingsContext';
import { db } from '@/data/db';

/**
 * Helper-only screens (word editor, routine editor) sit behind the profile's
 * optional PIN. One unlock lasts 15 minutes across modules.
 * This guards against accidental changes; it is not security (the PIN is
 * stored on the device).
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

  if (profile === undefined) return null; // loading
  if (!profile?.editPin || Date.now() < unlockedUntil) return <>{children}</>;

  return (
    <main className="page">
      <form
        className="form"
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
        <label htmlFor="pin" className="field-label">
          {t('pinEnter')}
        </label>
        <input
          id="pin"
          className="text-input text-input--pin"
          type="password"
          inputMode="numeric"
          autoComplete="off"
          autoFocus
          value={value}
          onChange={(e) => setValue(e.target.value.replace(/\D/g, ''))}
          aria-invalid={wrong}
          aria-describedby={wrong ? 'pin-error' : undefined}
        />
        {wrong && (
          <p id="pin-error" className="error" role="alert">
            {t('pinWrong')}
          </p>
        )}
        <button type="submit" data-scan className="bar-btn bar-btn--primary">
          🔓 {t('unlock')}
        </button>
      </form>
    </main>
  );
}
