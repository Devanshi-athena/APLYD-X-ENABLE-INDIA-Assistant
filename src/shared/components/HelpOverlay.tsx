import { useEffect, useRef } from 'react';
import { useSettings } from '@/core/settings/SettingsContext';
import { speak } from '@/core/audio/speech';

/**
 * "I need help": shown full screen and spoken, and it stays up until the
 * user or helper closes it (MD-05, MyDay flow A).
 */
export function HelpOverlay({ message, closeLabel, onClose }: { message: string; closeLabel: string; onClose: () => void }) {
  const { settings } = useSettings();
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    closeRef.current?.focus();
    if (settings.soundOn) void speak({ text: message, lang: settings.lang });
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []); // speak once, when shown

  return (
    <div className="large-view" role="alertdialog" aria-modal="true" aria-label={message}>
      <span className="large-view__icon" aria-hidden="true">
        🙋
      </span>
      <p className="large-view__text">{message}</p>
      <div className="large-view__actions">
        <button type="button" data-scan className="bar-btn" onClick={() => speak({ text: message, lang: settings.lang })}>
          🔊 {message}
        </button>
        <button ref={closeRef} type="button" data-scan className="bar-btn bar-btn--primary" onClick={onClose}>
          {closeLabel}
        </button>
      </div>
    </div>
  );
}
