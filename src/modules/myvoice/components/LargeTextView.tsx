import { useEffect, useRef } from 'react';
import { useSettings } from '@/core/settings/SettingsContext';
import { mv } from '../strings';
import { isMultilingual } from '@/config';
import { sentenceText, type SentenceItem } from '../sentence';
import { SymbolVisual } from './SymbolTile';

/**
 * Full-screen message for the listener (MV-10). Used when sound fails,
 * when sound is off, or when the user taps "Show".
 * Shows the sentence in the current language (and the other one below, when enabled).
 */
export function LargeTextView({
  items,
  soundFailed,
  onSpeakAgain,
  onClose,
}: {
  items: SentenceItem[];
  soundFailed: boolean;
  onSpeakAgain: () => void;
  onClose: () => void;
}) {
  const { L, settings } = useSettings();
  const closeRef = useRef<HTMLButtonElement>(null);
  const other = settings.lang === 'en' ? 'ta' : 'en';

  useEffect(() => {
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div className="large-view" role="dialog" aria-modal="true" aria-label={sentenceText(items, settings.lang)}>
      {soundFailed && (
        <p className="large-view__warn" role="alert">
          {L(mv.soundFailed)}
        </p>
      )}
      <div className="large-view__symbols">
        {items.map((i) => (
          <SymbolVisual key={i.uid} symbol={i.symbol} photo={i.photo} />
        ))}
      </div>
      <p className="large-view__text" lang={settings.lang}>
        {sentenceText(items, settings.lang)}
      </p>
      {isMultilingual && (
        <p className="large-view__other" lang={other}>
          {sentenceText(items, other)}
        </p>
      )}
      <div className="large-view__actions">
        <button type="button" data-scan className="bar-btn bar-btn--primary" onClick={onSpeakAgain}>
          🔊 {L(mv.speakAgain)}
        </button>
        <button ref={closeRef} type="button" data-scan className="bar-btn" onClick={onClose}>
          ✕ {L(mv.close)}
        </button>
      </div>
    </div>
  );
}
