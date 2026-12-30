import { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { useSettings } from '@/core/settings/SettingsContext';
import { db } from '@/data/db';
import { markEditUnlocked } from './EditLock';

const VALID = /^\d{4,8}$/;

/** Set or remove the profile's helper PIN. Removing needs the current PIN. */
export function PinSettings() {
  const { t, settings } = useSettings();
  const pid = settings.activeProfileId;
  const profile = useLiveQuery(() => db.profiles.get(pid).then((p) => p ?? null), [pid]);
  const [draft, setDraft] = useState('');
  const [wrong, setWrong] = useState(false);
  const isSet = !!profile?.editPin;

  return (
    <form
      className="stack stack--sm"
      onSubmit={(e) => {
        e.preventDefault();
        if (isSet) {
          if (draft !== profile!.editPin) {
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
      <div className="row row--between">
        <span className="field__label">{t('pinTitle')}</span>
        <span className={`badge ${isSet ? 'badge--success' : ''}`}>{isSet ? t('pinIsSet') : t('pinOff')}</span>
      </div>
      <p className="field__hint">{t('pinHelp')}</p>
      <div className="row">
        <label className="sr-only" htmlFor="pin-setting">
          {isSet ? t('pinCurrent') : t('pinNew')}
        </label>
        <input
          id="pin-setting"
          className="input input--pin"
          type="password"
          inputMode="numeric"
          autoComplete="new-password"
          placeholder={isSet ? t('pinCurrent') : t('pinNew')}
          value={draft}
          onChange={(e) => setDraft(e.target.value.replace(/\D/g, '').slice(0, 8))}
        />
        <button type="submit" data-scan className={`btn ${isSet ? 'btn--danger-soft' : 'btn--primary'}`} disabled={!VALID.test(draft)}>
          {isSet ? t('pinRemove') : t('pinSave')}
        </button>
      </div>
      {wrong && (
        <p className="error" role="alert">
          {t('pinWrong')}
        </p>
      )}
    </form>
  );
}
