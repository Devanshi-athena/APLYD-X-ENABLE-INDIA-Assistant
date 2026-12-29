import { useEffect, useRef, useState } from 'react';
import { useSettings } from '@/core/settings/SettingsContext';
import { mv } from '../strings';

/**
 * "It's not here" (flow A, slide 13): type the word if the user can,
 * or ask the listener for yes/no questions. Either way the gap is saved
 * to the "Words to add" list for a helper.
 */
export function NotHereDialog({
  onTyped,
  onAskYesNo,
  onClose,
}: {
  onTyped: (word: string) => void;
  onAskYesNo: () => void;
  onClose: () => void;
}) {
  const { L } = useSettings();
  const [word, setWord] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div className="dialog-backdrop">
      <div className="dialog" role="dialog" aria-modal="true" aria-labelledby="nothere-title">
        <h2 id="nothere-title">{L(mv.notHere)}</h2>
        <p className="muted">{L(mv.notHereHelp)}</p>
        <form
          className="dialog__row"
          onSubmit={(e) => {
            e.preventDefault();
            if (word.trim()) onTyped(word.trim());
          }}
        >
          <label className="sr-only" htmlFor="nothere-word">
            {L(mv.typeWord)}
          </label>
          <input
            id="nothere-word"
            ref={inputRef}
            className="text-input"
            value={word}
            placeholder={L(mv.typeWord)}
            onChange={(e) => setWord(e.target.value)}
            autoComplete="off"
          />
          <button type="submit" data-scan className="bar-btn bar-btn--primary" disabled={!word.trim()}>
            ➕ {L(mv.addToSentence)}
          </button>
        </form>
        <button type="button" data-scan className="bar-btn bar-btn--wide" onClick={onAskYesNo}>
          🔊 {L(mv.askYesNo)}
        </button>
        <button type="button" data-scan className="bar-btn bar-btn--wide" onClick={onClose}>
          ✕ {L(mv.close)}
        </button>
      </div>
    </div>
  );
}
