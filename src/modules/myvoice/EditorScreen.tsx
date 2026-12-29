import { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { useSettings } from '@/core/settings/SettingsContext';
import { speak } from '@/core/audio/speech';
import { AppHeader } from '@/shared/components/AppHeader';
import { db } from '@/data/db';
import { demoBoard } from './data/board';
import { mv } from './strings';
import { PinGate } from './components/PinGate';
import { AddWordForm } from './components/AddWordForm';
import { SymbolVisual } from './components/SymbolTile';

/** Helper/caregiver screen: words to add, add a word, manage words, edit lock. */
export function EditorScreen() {
  const { L, settings } = useSettings();
  const pid = settings.activeProfileId;
  const profile = useLiveQuery(() => db.profiles.get(pid).then((p) => p ?? null), [pid]);
  const missing = useLiveQuery(() => db.missingWords.where('profileId').equals(pid).reverse().sortBy('createdAt'), [pid]) ?? [];
  const custom = useLiveQuery(() => db.customSymbols.where('profileId').equals(pid).toArray(), [pid]) ?? [];
  const [unlocked, setUnlocked] = useState(false);
  const [prefill, setPrefill] = useState<{ label: string; missingId?: number }>({ label: '' });
  const [pinDraft, setPinDraft] = useState('');
  const [savedNote, setSavedNote] = useState(false);

  const header = <AppHeader title={L(mv.editorTitle)} accent="var(--myvoice)" />;

  if (profile === undefined) return header; // loading
  if (profile?.editPin && !unlocked)
    return (
      <>
        {header}
        <main className="page">
          <PinGate pin={profile.editPin} onUnlock={() => setUnlocked(true)} />
        </main>
      </>
    );

  return (
    <>
      {header}
      <main className="page mv-editor">
        <section>
          <h2>{L(mv.wordsToAdd)}</h2>
          {missing.length === 0 ? (
            <p className="muted">{L(mv.noneYet)}</p>
          ) : (
            <ul className="list">
              {missing.map((m) => (
                <li key={m.id} className="list__row">
                  <span className="list__main">{m.note}</span>
                  <span className="muted">{new Date(m.createdAt).toLocaleDateString()}</span>
                  <button type="button" data-scan className="bar-btn" onClick={() => setPrefill({ label: m.note.startsWith('(') ? '' : m.note, missingId: m.id })}>
                    ➕ {L(mv.addWord)}
                  </button>
                  <button type="button" data-scan className="bar-btn" onClick={() => m.id && db.missingWords.delete(m.id)}>
                    ✕ {L(mv.delete)}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section>
          <h2>{L(mv.addWord)}</h2>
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
          {savedNote && (
            <p className="success" role="status">
              {L(mv.saved)}
            </p>
          )}
        </section>

        <section>
          <h2>{L(mv.addedWords)}</h2>
          {custom.length === 0 ? (
            <p className="muted">{L(mv.noneYet)}</p>
          ) : (
            <ul className="list">
              {custom.map((c) => (
                <li key={c.id} className="list__row">
                  <SymbolVisual symbol={c} photo={c.photo} size="sm" />
                  <span className="list__main">
                    {L(c.label)} <span className="muted">· {L(demoBoard.categories.find((k) => k.id === c.categoryId)?.label ?? mv.category)}</span>
                  </span>
                  <button
                    type="button"
                    data-scan
                    className="bar-btn"
                    onClick={() => speak({ text: L(c.label), lang: settings.lang, recording: c.recording?.[settings.lang] })}
                  >
                    ▶ {L(mv.play)}
                  </button>
                  <button type="button" data-scan className="bar-btn" onClick={() => confirm(L(mv.confirmDelete)) && db.customSymbols.delete(c.id)}>
                    ✕ {L(mv.delete)}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section>
          <h2>{L(mv.pinTitle)}</h2>
          <p className="muted">{L(mv.pinHelp)}</p>
          {profile?.editPin ? (
            <div className="choice-row">
              <span>{L(mv.pinIsSet)}</span>
              <button type="button" data-scan className="bar-btn" onClick={() => db.profiles.update(pid, { editPin: undefined })}>
                🔓 {L(mv.pinRemove)}
              </button>
            </div>
          ) : (
            <form
              className="choice-row"
              onSubmit={(e) => {
                e.preventDefault();
                if (!/^\d{4,8}$/.test(pinDraft)) return;
                void db.profiles.update(pid, { editPin: pinDraft });
                setUnlocked(true); // the helper who set it stays in
                setPinDraft('');
              }}
            >
              <label className="sr-only" htmlFor="new-pin">
                PIN
              </label>
              <input
                id="new-pin"
                className="text-input text-input--pin"
                type="password"
                inputMode="numeric"
                autoComplete="new-password"
                value={pinDraft}
                onChange={(e) => setPinDraft(e.target.value.replace(/\D/g, '').slice(0, 8))}
              />
              <button type="submit" data-scan className="bar-btn" disabled={!/^\d{4,8}$/.test(pinDraft)}>
                🔒 {L(mv.pinSave)}
              </button>
            </form>
          )}
        </section>
      </main>
    </>
  );
}
