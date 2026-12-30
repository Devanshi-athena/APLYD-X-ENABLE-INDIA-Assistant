import { Delete, Maximize2, RotateCcw, Volume2, X } from 'lucide-react';
import { useSettings } from '@/core/settings/SettingsContext';
import { useTapGuard } from '@/shared/useTapGuard';
import type { Localized } from '@/core/i18n/types';
import type { ReactNode } from 'react';
import { mv } from '../strings';
import { sentenceText, type SentenceState } from '../sentence';
import { SymbolVisual } from './SymbolTile';

function Action({ icon, label, onClick, disabled }: { icon: ReactNode; label: Localized; onClick: () => void; disabled?: boolean }) {
  const { L } = useSettings();
  const guard = useTapGuard(onClick);
  return (
    <button type="button" data-scan disabled={disabled} className="action" {...guard}>
      {icon}
      <span>{L(label)}</span>
    </button>
  );
}

interface Props {
  state: SentenceState;
  onSpeak: () => void;
  onShow: () => void;
  onUndo: () => void;
  onClear: () => void;
  onRestore: () => void;
}

/** Message bar: speak, show, delete last and clear are always one tap away (MV-02, MV-03). */
export function SentenceBar({ state, onSpeak, onShow, onUndo, onClear, onRestore }: Props) {
  const { L, settings } = useSettings();
  const empty = state.items.length === 0;
  const speakGuard = useTapGuard(onSpeak);
  return (
    <section className="msg" aria-label={L(mv.sentence)}>
      <div className="msg__main">
        <div className="msg__items" aria-live="polite">
          {empty ? (
            <span className="msg__empty">{L(mv.sentenceEmpty)}</span>
          ) : (
            state.items.map((i) => (
              <span key={i.uid} className="msg__chip">
                <SymbolVisual symbol={i.symbol} photo={i.photo} size="sm" />
                <span>{L(i.symbol.label)}</span>
              </span>
            ))
          )}
        </div>
        <button type="button" data-scan className="msg__speak" disabled={empty} {...speakGuard}>
          <Volume2 aria-hidden="true" />
          <span>{L(mv.speak)}</span>
        </button>
      </div>
      {!empty && (
        <p className="msg__preview">
          <Volume2 aria-hidden="true" /> “{sentenceText(state.items, settings.lang)}”
        </p>
      )}
      <div className="msg__tools">
        <Action icon={<Maximize2 />} label={mv.show} onClick={onShow} disabled={empty} />
        <Action icon={<Delete />} label={mv.deleteLast} onClick={onUndo} disabled={empty} />
        {empty && state.lastCleared ? (
          <Action icon={<RotateCcw />} label={mv.restore} onClick={onRestore} />
        ) : (
          <Action icon={<X />} label={mv.clear} onClick={onClear} disabled={empty} />
        )}
      </div>
    </section>
  );
}
