import { useState } from 'react';
import { MessageCircleQuestion, Plus } from 'lucide-react';
import { useSettings } from '@/core/settings/SettingsContext';
import { Sheet } from '@/shared/ui/Sheet';
import { mv } from '../strings';

/**
 * "It's not here": type the word, or ask the listener for yes/no questions.
 * Either way the gap is saved to the helper's list.
 */
export function NotHereDialog({ onTyped, onAskYesNo, onClose }: { onTyped: (word: string) => void; onAskYesNo: () => void; onClose: () => void }) {
  const { L } = useSettings();
  const [word, setWord] = useState('');
  return (
    <Sheet title={L(mv.notHere)} onClose={onClose}>
      <p className="muted">{L(mv.notHereHelp)}</p>
      <form
        className="stack stack--sm"
        onSubmit={(e) => {
          e.preventDefault();
          if (word.trim()) onTyped(word.trim());
        }}
      >
        <label className="sr-only" htmlFor="nothere-word">
          {L(mv.typeWord)}
        </label>
        <input id="nothere-word" className="input" value={word} placeholder={L(mv.typeWord)} onChange={(e) => setWord(e.target.value)} autoComplete="off" />
        <button type="submit" data-scan className="btn btn--primary btn--block" disabled={!word.trim()}>
          <Plus /> {L(mv.addToSentence)}
        </button>
      </form>
      <hr className="divider" />
      <button type="button" data-scan className="btn btn--secondary btn--block btn--lg" onClick={onAskYesNo}>
        <MessageCircleQuestion /> {L(mv.askYesNo)}
      </button>
    </Sheet>
  );
}
