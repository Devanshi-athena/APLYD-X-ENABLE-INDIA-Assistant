import { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { Play, Plus, Trash2, X } from 'lucide-react';
import { useSettings } from '@/core/settings/SettingsContext';
import { speak } from '@/core/audio/speech';
import { TopBar } from '@/shared/ui/TopBar';
import { Banner, Empty } from '@/shared/ui/Controls';
import { EditLock } from '@/shared/components/EditLock';
import { db } from '@/data/db';
import { demoBoard } from './data/board';
import { mv } from './strings';
import { spokenText } from './sentence';
import { AddWordForm } from './components/AddWordForm';
import { SymbolVisual } from './components/SymbolTile';

/** Helper screen: requested words, add a word, manage added words. */
export function EditorScreen() {
  const { L, settings } = useSettings();
  const pid = settings.activeProfileId;
  const missing = useLiveQuery(() => db.missingWords.where('profileId').equals(pid).reverse().sortBy('createdAt'), [pid]) ?? [];
  const custom = useLiveQuery(() => db.customSymbols.where('profileId').equals(pid).toArray(), [pid]) ?? [];
  const [prefill, setPrefill] = useState<{ label: string; missingId?: number }>({ label: '' });
  const [savedNote, setSavedNote] = useState(false);

  return (
    <>
      <TopBar title={L(mv.editorTitle)} sub="MyVoice" back="/myvoice" />
      <EditLock>
        <main className="page page--narrow">
          <section className="section">
            <div>
              <h2 className="section__title">{L(mv.wordsToAdd)}</h2>
              <p className="field__hint">{L(mv.wordsToAddHint)}</p>
            </div>
            {missing.length === 0 ? (
              <div className="card">
                <Empty>{L(mv.noneYet)}</Empty>
              </div>
            ) : (
              <ul className="list">
                {missing.map((m) => (
                  <li key={m.id} className="list__item">
                    <span className="list__body">
                      <span className="list__title">{m.note}</span>
                      <span className="list__sub">{new Date(m.createdAt).toLocaleDateString()}</span>
                    </span>
                    <span className="list__actions">
                      <button
                        type="button"
                        data-scan
                        className="btn btn--soft btn--sm"
                        onClick={() => {
                          setPrefill({ label: m.note.startsWith('(') ? '' : m.note, missingId: m.id });
                          document.getElementById('add-word')?.scrollIntoView({ behavior: 'smooth' });
                        }}
                      >
                        <Plus /> {L(mv.addThis)}
                      </button>
                      <button type="button" data-scan className="icon-btn" aria-label={L(mv.dismiss)} onClick={() => m.id && db.missingWords.delete(m.id)}>
                        <X />
                      </button>
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="section" id="add-word">
            <h2 className="section__title">{L(mv.addWord)}</h2>
            {savedNote && (
              <Banner tone="success" role="status">
                {L(mv.saved)}
              </Banner>
            )}
            <div className="card card--lg">
              <AddWordForm
                key={`${prefill.missingId ?? 'new'}-${prefill.label}`}
                initialLabel={prefill.label}
                onSaved={() => {
                  if (prefill.missingId) void db.missingWords.delete(prefill.missingId);
                  setPrefill({ label: '' });
                  setSavedNote(true);
                }}
                onEdit={() => setSavedNote(false)}
              />
            </div>
          </section>

          <section className="section">
            <h2 className="section__title">{L(mv.addedWords)}</h2>
            {custom.length === 0 ? (
              <div className="card">
                <Empty>{L(mv.noneYet)}</Empty>
              </div>
            ) : (
              <ul className="list">
                {custom.map((c) => (
                  <li key={c.id} className="list__item">
                    <SymbolVisual symbol={c} photo={c.photo} size="sm" />
                    <span className="list__body">
                      <span className="list__title">{L(c.label)}</span>
                      <span className="list__sub">{L(demoBoard.categories.find((k) => k.id === c.categoryId)?.label ?? mv.category)}</span>
                    </span>
                    <span className="list__actions">
                      <button
                        type="button"
                        data-scan
                        className="icon-btn"
                        aria-label={L(mv.play)}
                        onClick={() => speak({ text: spokenText(c, settings.lang), lang: settings.lang, recording: c.recording?.[settings.lang] })}
                      >
                        <Play />
                      </button>
                      <button type="button" data-scan className="icon-btn" aria-label={L(mv.delete)} onClick={() => confirm(L(mv.confirmDelete)) && db.customSymbols.delete(c.id)}>
                        <Trash2 />
                      </button>
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </main>
      </EditLock>
    </>
  );
}
