import { useState } from 'react';
import { useSettings } from '@/core/settings/SettingsContext';
import { mv } from '../strings';

/**
 * Edit lock. This is a simple guard against accidental changes, not
 * security: the PIN is stored on the device in plain form.
 */
export function PinGate({ pin, onUnlock }: { pin: string; onUnlock: () => void }) {
  const { L } = useSettings();
  const [value, setValue] = useState('');
  const [wrong, setWrong] = useState(false);
  return (
    <form
      className="mv-form"
      onSubmit={(e) => {
        e.preventDefault();
        if (value === pin) onUnlock();
        else {
          setWrong(true);
          setValue('');
        }
      }}
    >
      <label htmlFor="pin" className="field-label">
        {L(mv.pinEnter)}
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
          {L(mv.pinWrong)}
        </p>
      )}
      <button type="submit" data-scan className="bar-btn bar-btn--primary">
        🔓 {L(mv.unlock)}
      </button>
    </form>
  );
}
