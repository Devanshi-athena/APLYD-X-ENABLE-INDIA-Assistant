import { useState } from 'react';
import { Check } from 'lucide-react';
import { useSettings } from '@/core/settings/SettingsContext';
import type { Lang } from '@/core/i18n/types';
import { db, logEvent } from '@/data/db';
import { uid } from '@/shared/media';
import { Pictogram } from '@/shared/ui/Pictogram';
import { PictureField } from '@/shared/components/PictureField';
import { VoiceRecorder } from '@/shared/components/VoiceRecorder';
import { ENABLED_LANGS } from '@/config';
import { demoBoard } from '../data/board';
import { mv } from '../strings';

/**
 * Add a personal word: picture (symbol or own photo), label, optional phrase
 * and own voice, fully offline (MV-08). The user approves before it is saved.
 * New words go at the end of their topic, so other pictures keep their places.
 */
export function AddWordForm({ initialLabel = '', onSaved, onEdit }: { initialLabel?: string; onSaved?: () => void; onEdit?: () => void }) {
  const { L, settings } = useSettings();
  const [categoryId, setCategoryId] = useState(demoBoard.categories[1].id);
  const [label, setLabel] = useState(initialLabel);
  const [phrase, setPhrase] = useState('');
  const [picture, setPicture] = useState<{ symbol?: string; photo?: Blob }>({});
  const [recordings, setRecordings] = useState<Partial<Record<Lang, Blob>>>({});
  const [error, setError] = useState<string | null>(null);

  const save = async () => {
    const en = label.trim();
    if (!en) {
      setError(L(mv.needLabel));
      return;
    }
    await db.customSymbols.add({
      id: uid(),
      profileId: settings.activeProfileId,
      categoryId,
      label: { en },
      ...(phrase.trim() ? { speech: { en: phrase.trim() } } : {}),
      symbol: picture.symbol,
      photo: picture.photo,
      kind: 'thing',
      recording: recordings,
      createdAt: Date.now(),
    });
    logEvent({ profileId: settings.activeProfileId, module: 'myvoice', event: 'word-added', data: { categoryId, photo: !!picture.photo } });
    setLabel('');
    setPhrase('');
    setPicture({});
    setRecordings({});
    setError(null);
    onSaved?.();
  };

  return (
    <form
      className="stack"
      onChange={onEdit}
      onSubmit={(e) => {
        e.preventDefault();
        void save();
      }}
    >
      <label className="field">
        <span className="field__label">{L(mv.labelEn)}</span>
        <input className="input" value={label} onChange={(e) => setLabel(e.target.value)} autoComplete="off" />
      </label>

      <div className="field">
        <span className="field__label">{L(mv.picture)}</span>
        <PictureField symbol={picture.symbol} photo={picture.photo} hint={label} onChange={setPicture} />
      </div>

      <fieldset className="field">
        <legend className="field__label">{L(mv.category)}</legend>
        <div className="chips">
          {demoBoard.categories.map((c) => (
            <button key={c.id} type="button" data-scan className="chip-btn" aria-pressed={c.id === categoryId} onClick={() => setCategoryId(c.id)}>
              <Pictogram symbol={c.symbol} size="xs" /> {L(c.label)}
            </button>
          ))}
        </div>
      </fieldset>

      <label className="field">
        <span className="field__label">{L(mv.phraseEn)}</span>
        <input className="input" value={phrase} placeholder={L(mv.phrasePlaceholder)} onChange={(e) => setPhrase(e.target.value)} autoComplete="off" />
      </label>

      <div className="field">
        <span className="field__label">{L(mv.voice)}</span>
        {ENABLED_LANGS.map((lang) => (
          <VoiceRecorder key={lang} lang={lang} value={recordings[lang]} onChange={(b) => setRecordings((r) => ({ ...r, [lang]: b }))} />
        ))}
      </div>

      <p className="banner banner--info small">{L(mv.userAgrees)}</p>
      <button type="submit" data-scan className="btn btn--primary btn--lg">
        <Check /> {L(mv.saveWord)}
      </button>
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
    </form>
  );
}
