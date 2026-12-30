import { useEffect, useRef } from 'react';
import { Volume2 } from 'lucide-react';
import { useSettings } from '@/core/settings/SettingsContext';
import { speak } from '@/core/audio/speech';
import { Pictogram } from '../ui/Pictogram';

/**
 * "I need help": shown full screen and spoken once. It stays up until the
 * user or helper closes it.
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
    <div className="fullscreen fullscreen--accent" role="alertdialog" aria-modal="true" aria-label={message}>
      <Pictogram symbol="help" size="xl" />
      <p className="fullscreen__text">{message}</p>
      <div className="fullscreen__actions">
        <button type="button" data-scan className="btn btn--secondary btn--lg" onClick={() => speak({ text: message, lang: settings.lang })}>
          <Volume2 /> {message}
        </button>
        <button ref={closeRef} type="button" data-scan className="btn btn--primary btn--lg" onClick={onClose}>
          {closeLabel}
        </button>
      </div>
    </div>
  );
}
