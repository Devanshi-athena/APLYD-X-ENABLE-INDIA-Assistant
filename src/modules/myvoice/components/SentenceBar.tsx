import { useSettings } from '@/core/settings/SettingsContext';
import { useTapGuard } from '@/shared/useTapGuard';
import type { Localized } from '@/core/i18n/types';
import { mv } from '../strings';
import { sentenceText, type SentenceState } from '../sentence';
import { SymbolVisual } from './SymbolTile';

function BarButton({ icon, label, onClick, primary, disabled }: { icon: string; label: Localized; onClick: () => void; primary?: boolean; disabled?: boolean }) {
  const { L } = useSettings();
  const guard = useTapGuard(onClick);
  return (
    <button type="button" data-scan disabled={disabled} className={`bar-btn ${primary ? 'bar-btn--primary' : ''}`} {...guard}>
      <span aria-hidden="true">{icon}</span> {L(label)}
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

/** Sentence bar: speaking, showing, undo and clear are one step away (MV-02, MV-03). */
export function SentenceBar({ state, onSpeak, onShow, onUndo, onClear, onRestore }: Props) {
  const { L, settings } = useSettings();
  const empty = state.items.length === 0;
  return (
    <section className="sentence" aria-label={L(mv.sentence)}>
      <div className="sentence__items" aria-live="polite">
        {empty ? (
          <span className="sentence__empty">{L(mv.sentenceEmpty)}</span>
        ) : (
          state.items.map((i) => (
            <span key={i.uid} className="chip">
              <SymbolVisual symbol={i.symbol} photo={i.photo} size="sm" />
              <span>{L(i.symbol.label)}</span>
            </span>
          ))
        )}
      </div>
      {!empty && (
        <p className="sentence__preview">
          <span aria-hidden="true">🔊 </span>
          {sentenceText(state.items, settings.lang)}
        </p>
      )}
      <div className="sentence__actions">
        <BarButton icon="🔊" label={mv.speak} onClick={onSpeak} primary disabled={empty} />
        <BarButton icon="🖥" label={mv.show} onClick={onShow} disabled={empty} />
        <BarButton icon="↶" label={mv.undo} onClick={onUndo} disabled={empty} />
        {empty && state.lastCleared ? (
          <BarButton icon="↺" label={mv.restore} onClick={onRestore} />
        ) : (
          <BarButton icon="✕" label={mv.clear} onClick={onClear} disabled={empty} />
        )}
      </div>
    </section>
  );
}
