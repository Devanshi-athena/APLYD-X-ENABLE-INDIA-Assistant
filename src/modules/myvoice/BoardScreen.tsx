import { useCallback, useState, type CSSProperties } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { useLiveQuery } from 'dexie-react-hooks';
import { ArrowLeft, Keyboard, LayoutGrid, Pencil } from 'lucide-react';
import { useSettings } from '@/core/settings/SettingsContext';
import { TopBar } from '@/shared/ui/TopBar';
import { Pictogram } from '@/shared/ui/Pictogram';
import { db, logEvent } from '@/data/db';
import { uid } from '@/shared/media';
import { demoBoard, MY_WORDS_ID, topicById } from './data/board';
import { mv } from './strings';
import type { SentenceItem } from './sentence';
import { speakSentence } from './speakSentence';
import { useSentence } from './SentenceContext';
import type { AacSymbol, CustomSymbol } from './types';
import { SymbolTile } from './components/SymbolTile';
import { SentenceBar } from './components/SentenceBar';
import { LargeTextView } from './components/LargeTextView';
import { NotHereDialog } from './components/NotHereDialog';

const NOT_HERE: AacSymbol = { id: 'not-here', label: mv.notHere, symbol: 'what', kind: 'question' };
const BOARD_PATH = '/myvoice';

/**
 * MyVoice board, following the two flows in the MVP deck:
 *  - home (/myvoice): message bar, quick messages, fixed core words, all topics;
 *  - topic (/myvoice/topic/:id): message bar, quick messages, that topic's words and "It's not here".
 * The message is kept while moving between the two.
 */
export function BoardScreen() {
  const { L, t, settings } = useSettings();
  const pid = settings.activeProfileId;
  const navigate = useNavigate();
  const { topicId } = useParams();
  const { sentence, dispatch, composeStart } = useSentence();
  const [overlay, setOverlay] = useState<{ items: SentenceItem[]; failed: boolean } | null>(null);
  const [notHereOpen, setNotHereOpen] = useState(false);

  const custom = useLiveQuery(() => db.customSymbols.where('profileId').equals(pid).sortBy('createdAt'), [pid]) ?? [];

  const isMine = topicId === MY_WORDS_ID;
  const topic = topicById(topicId);
  const onTopic = isMine || !!topic;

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

  const onQuick = async (symbol: AacSymbol) => {
    // Pain: also open "where does it hurt".
    if (symbol.id === 'pain' && topicId !== 'pain') navigate(`${BOARD_PATH}/topic/pain`);
    const result = await say([toItem(symbol)]);
    logEvent({ profileId: pid, module: 'myvoice', event: 'urgent', data: { id: symbol.id, result } });
  };

  // Words added on the device show in their topic, and all of them in "My words".
  const customHere = isMine ? custom : custom.filter((c) => c.categoryId === topicId);
  // Large text needs fewer columns to stay readable (200% => max 2, 150% => max 3).
  const maxCols = settings.textScale >= 2 ? 2 : settings.textScale >= 1.5 ? 3 : 6;
  const gridStyle = { '--cols': Math.min(settings.gridColumns, maxCols) } as CSSProperties;
  const topicTitle = isMine ? L(mv.myWords) : topic ? L(topic.label) : '';

  return (
    <>
      <TopBar
        title={onTopic ? topicTitle : 'MyVoice'}
        sub={onTopic ? 'MyVoice' : undefined}
        back={onTopic ? BOARD_PATH : undefined}
        actions={
          <>
            <button type="button" data-scan className="icon-btn" aria-label={L(mv.typeIt)} onClick={() => setNotHereOpen(true)}>
              <Keyboard />
            </button>
            <Link to={`${BOARD_PATH}/edit`} data-scan className="icon-btn" aria-label={L(mv.edit)}>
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

        {/* Quick messages: one tap, on every MyVoice screen (MV-07) */}
        <section aria-label={L(mv.urgent)} className="mv-urgent">
          {demoBoard.urgentIds.map((id) => (
            <SymbolTile key={id} symbol={demoBoard.symbols[id]} variant="urgent" onSelect={() => onQuick(demoBoard.symbols[id])} />
          ))}
        </section>

        {onTopic ? (
          <>
            <section aria-label={topicTitle} className="mv-grid" style={gridStyle}>
              {topic?.symbolIds.map((id) => (
                <SymbolTile key={id} symbol={demoBoard.symbols[id]} onSelect={() => add(toItem(demoBoard.symbols[id]))} />
              ))}
              {customHere.map((c) => (
                <SymbolTile key={c.id} symbol={c} photo={c.photo} onSelect={() => add(toItem(c, c))} />
              ))}
              <SymbolTile symbol={NOT_HERE} variant="action" onSelect={() => setNotHereOpen(true)} />
            </section>
            {isMine && custom.length === 0 && <p className="muted small">{L(mv.myWordsEmpty)}</p>}
            <Link to={BOARD_PATH} data-scan className="btn btn--secondary btn--lg btn--block">
              <ArrowLeft /> {L(mv.allTopics)}
            </Link>
          </>
        ) : (
          <>
            {/* Core words: fixed positions (motor planning) */}
            <section aria-labelledby="mv-core-h" className="section">
              <h2 id="mv-core-h" className="section__title">
                {L(mv.coreWords)}
              </h2>
              <div className="mv-core">
                {demoBoard.coreWordIds.map((id) => (
                  <SymbolTile key={id} symbol={demoBoard.symbols[id]} variant="core" onSelect={() => add(toItem(demoBoard.symbols[id]))} />
                ))}
              </div>
            </section>

            {/* Topics: all visible, fixed order */}
            <nav aria-labelledby="mv-topics-h" className="section">
              <h2 id="mv-topics-h" className="section__title">
                {L(mv.categories)}
              </h2>
              <div className="mv-topics">
                {demoBoard.categories.map((c) => (
                  <Link key={c.id} to={`${BOARD_PATH}/topic/${c.id}`} data-scan className="mv-topic">
                    <Pictogram symbol={c.symbol} size="sm" />
                    <span className="mv-topic__label">{L(c.label)}</span>
                  </Link>
                ))}
                {custom.length > 0 && (
                  <Link to={`${BOARD_PATH}/topic/${MY_WORDS_ID}`} data-scan className="mv-topic">
                    <span className="mv-topic__icon" aria-hidden="true">
                      <LayoutGrid />
                    </span>
                    <span className="mv-topic__label">
                      {L(mv.myWords)} ({custom.length})
                    </span>
                  </Link>
                )}
              </div>
            </nav>
          </>
        )}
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
            add(toItem({ id: `typed-${uid()}`, label: { en: word }, symbol: 'keyboard', kind: 'thing' }));
            logEvent({ profileId: pid, module: 'myvoice', event: 'not-here', data: { typed: true } });
            setNotHereOpen(false);
          }}
          onAskYesNo={() => {
            void db.missingWords.add({ profileId: pid, note: topic ? `(${L(topic.label)}) ?` : '?', createdAt: Date.now() });
            void say([toItem({ id: 'ask-yes-no', label: mv.askYesNo, symbol: 'what' })]);
            logEvent({ profileId: pid, module: 'myvoice', event: 'not-here', data: { typed: false } });
            setNotHereOpen(false);
          }}
        />
      )}
    </>
  );
}
