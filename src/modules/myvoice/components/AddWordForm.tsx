import { useRef, useState } from 'react';
import { useSettings } from '@/core/settings/SettingsContext';
import { startRecording, type Recorder } from '@/core/audio/recorder';
import { speak } from '@/core/audio/speech';
import type { Lang } from '@/core/i18n/types';
import { db, logEvent } from '@/data/db';
import { downscaleImage, uid, useBlobUrl } from '@/shared/media';
import { demoBoard } from '../data/board';
import { mv } from '../strings';
import { ENABLED_LANGS } from '@/config';

/**
 * Add a personal word: photo, label and own voice in Tamil and English,
 * fully offline (MV-08). Flow D, slide 13: the user approves before it is saved.
 * New words go at the end of their category, so other symbols keep their places.
 */
export function AddWordForm({
  initialLabel = '',
  onSaved,
  onEdit,
}: {
  initialLabel?: string;
  onSaved?: () => void;
  /** Called on first change, so the parent can hide its "Saved" note. */
  onEdit?: () => void;
}) {
  const { L, settings } = useSettings();
  const [categoryId, setCategoryId] = useState(demoBoard.categories[0].id);
  const [en, setEn] = useState(initialLabel);
  const [ta, setTa] = useState('');
  const [photo, setPhoto] = useState<Blob>();
  const [recordings, setRecordings] = useState<Partial<Record<Lang, Blob>>>({});
  const [recordingLang, setRecordingLang] = useState<Lang | null>(null);
  const [error, setError] = useState<string | null>(null);
  const recorder = useRef<Recorder | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  const photoUrl = useBlobUrl(photo);

  const toggleRecording = async (lang: Lang) => {
    if (recordingLang === lang && recorder.current) {
      const blob = await recorder.current.stop();
      recorder.current = null;
      setRecordingLang(null);
      setRecordings((r) => ({ ...r, [lang]: blob }));
      return;
    }
    if (recordingLang) return; // one recording at a time
    try {
      recorder.current = await startRecording();
      setRecordingLang(lang);
    } catch {
      setError(L(mv.micError));
    }
  };

  const save = async () => {
    const labelEn = en.trim();
    const labelTa = ta.trim();
    if (!labelEn && !labelTa) {
      setError(L(mv.needLabel));
      return;
    }
    await db.customSymbols.add({
      id: uid(),
      profileId: settings.activeProfileId,
      categoryId,
      label: { en: labelEn || labelTa, ta: labelTa || labelEn },
      emoji: photo ? undefined : '⭐',
      photo,
      recording: recordings,
      createdAt: Date.now(),
    });
    logEvent({ profileId: settings.activeProfileId, module: 'myvoice', event: 'word-added', data: { categoryId } });
    setEn('');
    setTa('');
    setPhoto(undefined);
    setRecordings({});
    setError(null);
    onSaved?.();
  };

  const recordButton = (lang: Lang) => (
    <div className="choice-row" key={lang}>
      <button type="button" data-scan className={`bar-btn ${recordingLang === lang ? 'bar-btn--recording' : ''}`} onClick={() => toggleRecording(lang)}>
        {recordingLang === lang ? `⏹ ${L(mv.stopRecording)}` : `🎙 ${L(lang === 'en' ? mv.recordEn : mv.recordTa)}`}
      </button>
      {recordings[lang] && (
        <button type="button" data-scan className="bar-btn" onClick={() => speak({ text: '', lang, recording: recordings[lang] })}>
          ▶ {L(mv.play)}
        </button>
      )}
    </div>
  );

  return (
    <form
      className="mv-form"
      onChange={onEdit}
      onSubmit={(e) => {
        e.preventDefault();
        void save();
      }}
    >
      <fieldset className="field">
        <legend>{L(mv.category)}</legend>
        <div className="choice-row">
          {demoBoard.categories.map((c) => (
            <button key={c.id} type="button" data-scan className="choice" aria-pressed={c.id === categoryId} onClick={() => setCategoryId(c.id)}>
              {c.emoji} {L(c.label)}
            </button>
          ))}
        </div>
      </fieldset>

      <label className="field-label" htmlFor="word-en">
        {L(mv.labelEn)}
      </label>
      <input id="word-en" className="text-input" lang="en" value={en} onChange={(e) => setEn(e.target.value)} autoComplete="off" />
      {ENABLED_LANGS.includes('ta') && (
        <>
          <label className="field-label" htmlFor="word-ta">
            {L(mv.labelTa)}
          </label>
          <input id="word-ta" className="text-input" lang="ta" value={ta} onChange={(e) => setTa(e.target.value)} autoComplete="off" />
        </>
      )}

      <fieldset className="field">
        <legend>{L(mv.photo)}</legend>
        <div className="choice-row">
          {photoUrl && <img className="photo-preview" src={photoUrl} alt="" />}
          <button type="button" data-scan className="bar-btn" onClick={() => fileInput.current?.click()}>
            📷 {L(mv.addPhoto)}
          </button>
          {photo && (
            <button type="button" data-scan className="bar-btn" onClick={() => setPhoto(undefined)}>
              ✕ {L(mv.removePhoto)}
            </button>
          )}
        </div>
        <input
          ref={fileInput}
          type="file"
          accept="image/*"
          hidden
          onChange={async (e) => {
            const f = e.target.files?.[0];
            if (f) setPhoto(await downscaleImage(f));
            e.target.value = '';
          }}
        />
      </fieldset>

      {ENABLED_LANGS.map(recordButton)}

      <p className="field-label">{L(mv.userAgrees)}</p>
      <button type="submit" data-scan className="bar-btn bar-btn--primary" disabled={!!recordingLang}>
        ✓ {L(mv.saveWord)}
      </button>
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
    </form>
  );
}
