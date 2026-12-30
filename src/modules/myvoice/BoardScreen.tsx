import { useCallback, useReducer, useRef, useState, type CSSProperties } from 'react';
import { Link } from 'react-router';
import { useLiveQuery } from 'dexie-react-hooks';
import { Keyboard, Pencil } from 'lucide-react';
import { useSettings } from '@/core/settings/SettingsContext';
import { TopBar } from '@/shared/ui/TopBar';
import { Pictogram } from '@/shared/ui/Pictogram';
import { db, logEvent } from '@/data/db';
import { uid } from '@/shared/media';
import { demoBoard, MY_WORDS_ID } from './data/board';
import { mv } from './strings';
import { emptySentence, sentenceReducer, type SentenceItem } from './sentence';
import { speakSentence } from './speakSentence';
import type { AacSymbol, CustomSymbol } from './types';
import { SymbolTile } from './components/SymbolTile';
import { SentenceBar } from './components/SentenceBar';
import { LargeTextView } from './components/LargeTextView';
import { NotHereDialog } from './components/NotHereDialog';

const NOT_HERE: AacSymbol = { id: 'not-here', label: mv.notHere, symbol: 'what', kind: 'question' };

export function BoardScreen() {
  const { L, t, settings } = useSettings();
  const pid = settings.activeProfileId;
  const [sentence, dispatch] = useReducer(sentenceReducer, emptySentence);
  const [categoryId, setCategoryId] = useState(demoBoard.categories[0].id);
  const [overlay, setOverlay] = useState<{ items: SentenceItem[]; failed: boolean } | null>(null);
  const [notHereOpen, setNotHereOpen] = useState(false);
  const composeStart = useRef<number | null>(null);

  const custom = useLiveQuery(() => db.customSymbols.where('profileId').equals(pid).sortBy('createdAt'), [pid]) ?? [];

  const toItem = (symbol: AacSymbol, c?: CustomSymbol): SentenceItem => ({ uid: uid(), symbol, recording: c?.recording, photo: c?.photo });

  const add = (item: SentenceItem) => {
    composeStart.current ??= Date.now();
    dispatch({ type: 'add', item });
  };

  /** Speak; if sound is off or fails, show the large-text screen instead (MV-10). */
  const say = useCallback(
    async (items: SentenceItem[]) => {
      if (!settings.soundOn) {
        setOverlay({ items, failed: false });
        return 'shown';
      }
      const result = await speakSentence(items, settings.lang);
      if (result === 'failed') setOverlay({ items, failed: true });
      return result;
    },
    [settings.soundOn, settings.lang],
  );

  const onSpeak = async () => {
    const result = await say(sentence.items);
    // Usability measure: time to compose a message. No message text is stored (MV-11).
    logEvent({
      profileId: pid,
      module: 'myvoice',
      event: 'speak',
      data: { words: sentence.items.length, composeMs: composeStart.current ? Date.now() - composeStart.current : null, result, lang: settings.lang },
    });
    composeStart.current = null;
  };

  const onUrgent = async (symbol: AacSymbol) => {
    const result = await say([toItem(symbol)]);
    logEvent({ profileId: pid, module: 'myvoice', event: 'urgent', data: { id: symbol.id, result } });
    // Pain: go straight to "where does it hurt / how much".
    if (symbol.id === 'pain') setCategoryId('pain');
  };

  const category = demoBoard.categories.find((c) => c.id === categoryId);
  const customHere = categoryId === MY_WORDS_ID ? custom : custom.filter((c) => c.categoryId === categoryId);
  // Large text needs fewer columns to stay readable (200% => max 2, 150% => max 3).
  const maxCols = settings.textScale >= 2 ? 2 : settings.textScale >= 1.5 ? 3 : 6;
  const gridStyle = { '--cols': Math.min(settings.gridColumns, maxCols) } as CSSProperties;

  return (
    <>
      <TopBar
        title="MyVoice"
        actions={
          <>
            <button type="button" data-scan className="icon-btn" aria-label={L(mv.typeIt)} onClick={() => setNotHereOpen(true)}>
              <Keyboard />
            </button>
            <Link to="edit" data-scan className="icon-btn" aria-label={L(mv.edit)}>
              <Pencil />
            </Link>
          </>
        }
      />
      <main className="page page--tight mv">
        <SentenceBar
          state={sentence}
          onSpeak={onSpeak}
          onShow={() => setOverlay({ items: sentence.items, failed: false })}
          onUndo={() => {
            dispatch({ type: 'undo' });
            logEvent({ profileId: pid, module: 'myvoice', event: 'undo' });
          }}
          onClear={() => dispatch({ type: 'clear' })}
          onRestore={() => dispatch({ type: 'restore' })}
        />

        {/* Urgent shortcuts: one selection, always visible (MV-07) */}
        <section aria-label={L(mv.urgent)} className="mv-urgent">
          {demoBoard.urgentIds.map((id) => (
            <SymbolTile key={id} symbol={demoBoard.symbols[id]} variant="urgent" onSelect={() => onUrgent(demoBoard.symbols[id])} />
          ))}
        </section>

        {/* Core words: fixed positions (motor planning) */}
        <section aria-label={L(mv.coreWords)} className="mv-core">
          {demoBoard.coreWordIds.map((id) => (
            <SymbolTile key={id} symbol={demoBoard.symbols[id]} variant="core" onSelect={() => add(toItem(demoBoard.symbols[id]))} />
          ))}
        </section>

        <nav className="mv-tabs" aria-label={L(mv.categories)}>
          {demoBoard.categories.map((c) => (
            <button key={c.id} type="button" data-scan className="mv-tab" aria-pressed={c.id === categoryId} onClick={() => setCategoryId(c.id)}>
              <Pictogram symbol={c.symbol} size="xs" />
              {L(c.label)}
            </button>
          ))}
          <button type="button" data-scan className="mv-tab" aria-pressed={categoryId === MY_WORDS_ID} onClick={() => setCategoryId(MY_WORDS_ID)}>
            <Pictogram symbol="i" size="xs" />
            {L(mv.myWords)}
            {custom.length > 0 && <span className="badge">{custom.length}</span>}
          </button>
        </nav>

        <section aria-label={category ? L(category.label) : L(mv.myWords)} className="mv-grid" style={gridStyle}>
          {category?.symbolIds.map((id) => (
            <SymbolTile key={id} symbol={demoBoard.symbols[id]} onSelect={() => add(toItem(demoBoard.symbols[id]))} />
          ))}
          {customHere.map((c) => (
            <SymbolTile key={c.id} symbol={c} photo={c.photo} onSelect={() => add(toItem(c, c))} />
          ))}
          <SymbolTile symbol={NOT_HERE} variant="action" onSelect={() => setNotHereOpen(true)} />
        </section>
        {categoryId === MY_WORDS_ID && custom.length === 0 && <p className="muted small">{L(mv.myWordsEmpty)}</p>}
        <p className="sr-only">{t('demoNote')}</p>
      </main>

      {overlay && (
        <LargeTextView
          items={overlay.items}
          soundFailed={overlay.failed}
          onSpeakAgain={async () => {
            const result = await speakSentence(overlay.items, settings.lang);
            setOverlay({ ...overlay, failed: result === 'failed' });
          }}
          onClose={() => setOverlay(null)}
        />
      )}

      {notHereOpen && (
        <NotHereDialog
          onClose={() => setNotHereOpen(false)}
          onTyped={(word) => {
            void db.missingWords.add({ profileId: pid, note: word, createdAt: Date.now() });
            add(toItem({ id: `typed-${uid()}`, label: { en: word, ta: word }, symbol: 'keyboard', kind: 'thing' }));
            logEvent({ profileId: pid, module: 'myvoice', event: 'not-here', data: { typed: true } });
            setNotHereOpen(false);
          }}
          onAskYesNo={() => {
            void db.missingWords.add({ profileId: pid, note: category ? `(${L(category.label)}) ?` : '?', createdAt: Date.now() });
            void say([toItem({ id: 'ask-yes-no', label: mv.askYesNo, symbol: 'what' })]);
            logEvent({ profileId: pid, module: 'myvoice', event: 'not-here', data: { typed: false } });
            setNotHereOpen(false);
          }}
        />
      )}
    </>
  );
}
