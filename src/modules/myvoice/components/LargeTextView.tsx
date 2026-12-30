import { useEffect, useRef } from 'react';
import { Volume2, X } from 'lucide-react';
import { useSettings } from '@/core/settings/SettingsContext';
import { isMultilingual } from '@/config';
import { Banner } from '@/shared/ui/Controls';
import { mv } from '../strings';
import { sentenceText, type SentenceItem } from '../sentence';
import { SymbolVisual } from './SymbolTile';

/**
 * Full-screen message for the listener (MV-10): used when sound fails, when
 * sound is off, or when the user taps "Show".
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
  const text = sentenceText(items, settings.lang);

  useEffect(() => {
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div className="fullscreen" role="dialog" aria-modal="true" aria-label={text}>
      {soundFailed && (
        <Banner tone="warning" role="alert">
          {L(mv.soundFailed)}
        </Banner>
      )}
      <div className="fullscreen__symbols">
        {items.map((i) => (
          <SymbolVisual key={i.uid} symbol={i.symbol} photo={i.photo} size="lg" />
        ))}
      </div>
      <p className="fullscreen__text" lang={settings.lang}>
        {text}
      </p>
      {isMultilingual && (
        <p className="lead" lang={other}>
          {sentenceText(items, other)}
        </p>
      )}
      <div className="fullscreen__actions">
        <button type="button" data-scan className="btn btn--primary btn--lg" onClick={onSpeakAgain}>
          <Volume2 /> {L(mv.speakAgain)}
        </button>
        <button ref={closeRef} type="button" data-scan className="btn btn--secondary btn--lg" onClick={onClose}>
          <X /> {L(mv.close)}
        </button>
      </div>
    </div>
  );
}
