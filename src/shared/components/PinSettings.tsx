import { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { useSettings } from '@/core/settings/SettingsContext';
import { db } from '@/data/db';
import { markEditUnlocked } from './EditLock';

const VALID = /^\d{4,8}$/;

/** Set or remove the profile's edit PIN (Settings screen). Removing needs the current PIN. */
export function PinSettings() {
  const { t, settings } = useSettings();
  const pid = settings.activeProfileId;
  const profile = useLiveQuery(() => db.profiles.get(pid).then((p) => p ?? null), [pid]);
  const [draft, setDraft] = useState('');
  const [wrong, setWrong] = useState(false);
  const digits = (v: string) => v.replace(/\D/g, '').slice(0, 8);

  return (
    <fieldset className="field">
      <legend>{t('pinTitle')}</legend>
      <p className="muted">{t('pinHelp')}</p>
      <form
        className="choice-row"
        onSubmit={(e) => {
          e.preventDefault();
          if (profile?.editPin) {
            if (draft !== profile.editPin) {
              setWrong(true);
              return;
            }
            void db.profiles.update(pid, { editPin: undefined });
          } else {
            if (!VALID.test(draft)) return;
            void db.profiles.update(pid, { editPin: draft });
            markEditUnlocked(); // the helper who set it stays in
          }
          setDraft('');
          setWrong(false);
        }}
      >
        {profile?.editPin && <span>{t('pinIsSet')}</span>}
        <label className="sr-only" htmlFor="pin-setting">
          {profile?.editPin ? t('pinCurrent') : t('pinNew')}
        </label>
        <input
          id="pin-setting"
          className="text-input text-input--pin"
          type="password"
          inputMode="numeric"
          autoComplete="new-password"
          placeholder={profile?.editPin ? t('pinCurrent') : t('pinNew')}
          value={draft}
          onChange={(e) => setDraft(digits(e.target.value))}
        />
        <button type="submit" data-scan className="bar-btn" disabled={!VALID.test(draft)}>
          {profile?.editPin ? `🔓 ${t('pinRemove')}` : `🔒 ${t('pinSave')}`}
        </button>
      </form>
      {wrong && (
        <p className="error" role="alert">
          {t('pinWrong')}
        </p>
      )}
    </fieldset>
  );
}
