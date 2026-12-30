import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import { useSettings } from '@/core/settings/SettingsContext';
import { AppHeader } from '@/shared/components/AppHeader';
import { EditLock } from '@/shared/components/EditLock';
import { PhotoPicker } from '@/shared/components/PhotoPicker';
import { VoiceRecorder } from '@/shared/components/VoiceRecorder';
import { ENABLED_LANGS } from '@/config';
import { db, logEvent } from '@/data/db';
import { uid } from '@/shared/media';
import { md } from './strings';
import { saveRoutine } from './data/repo';
import { ROUTINE_EMOJI, TIMER_OPTIONS } from './data/presets';
import { StepPlayer } from './components/StepPlayer';
import type { Routine, RoutineStep } from './types';

/**
 * Create or edit a routine with the user (MD-06; flow C, slide 22):
 * add steps with photo, own voice and optional timer, preview as the user,
 * and save only when the user agrees. Works offline.
 */
export function RoutineEditScreen() {
  const { L } = useSettings();
  return (
    <>
      <AppHeader title={L(md.editorTitle)} accent="var(--myday)" />
      <EditLock>
        <RoutineForm />
      </EditLock>
    </>
  );
}

const blankStep = (): RoutineStep => ({ id: uid(), text: { en: '', ta: '' } });

function RoutineForm() {
  const { L, settings } = useSettings();
  const pid = settings.activeProfileId;
  const navigate = useNavigate();
  const { id = 'new' } = useParams();
  const [routine, setRoutine] = useState<Routine | null>(null);
  const [preview, setPreview] = useState<number | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (id === 'new') {
      setRoutine({ id: uid(), title: { en: '', ta: '' }, emoji: ROUTINE_EMOJI[0], steps: [blankStep()], source: 'custom', profileId: pid, updatedAt: Date.now() });
      return;
    }
    void db.routines.get(id).then((r) => (r ? setRoutine(r) : navigate('/myday/edit', { replace: true })));
  }, [id, pid, navigate]);

  if (!routine) return null;

  const lang = settings.lang;
  const setStep = (i: number, patch: Partial<RoutineStep>) =>
    setRoutine({ ...routine, steps: routine.steps.map((s, n) => (n === i ? { ...s, ...patch } : s)) });
  const moveStep = (i: number, dir: -1 | 1) => {
    const steps = [...routine.steps];
    [steps[i], steps[i + dir]] = [steps[i + dir], steps[i]];
    setRoutine({ ...routine, steps });
  };
  // Hidden languages copy the visible text, so content stays complete for later.
  const fill = (t: { en: string; ta: string }) => ({ en: t.en.trim() || t.ta.trim(), ta: t.ta.trim() || t.en.trim() });
  const cleaned = (): Routine => ({
    ...routine,
    title: fill(routine.title),
    steps: routine.steps.filter((s) => s.text.en.trim() || s.text.ta.trim()).map((s) => ({ ...s, text: fill(s.text) })),
  });
  const valid = () => {
    const c = cleaned();
    return !!c.title.en && c.steps.length > 0;
  };

  return (
    <main className="page md-editor">
      <form
        className="form md-routine-form"
        onSubmit={async (e) => {
          e.preventDefault();
          if (!valid()) return setError(true);
          await saveRoutine(cleaned());
          logEvent({ profileId: pid, module: 'myday', event: 'routine-saved', data: { steps: cleaned().steps.length } });
          navigate('/myday/edit');
        }}
      >
        <label className="field-label" htmlFor="routine-name">
          {L(md.routineName)}
        </label>
        <input
          id="routine-name"
          className="text-input"
          value={routine.title[lang]}
          onChange={(e) => setRoutine({ ...routine, title: { ...routine.title, [lang]: e.target.value } })}
          autoComplete="off"
        />

        <fieldset className="field">
          <legend>{L(md.picture)}</legend>
          <div className="choice-row">
            {ROUTINE_EMOJI.map((em) => (
              <button key={em} type="button" data-scan className="choice choice--emoji" aria-pressed={routine.emoji === em} onClick={() => setRoutine({ ...routine, emoji: em })}>
                {em}
              </button>
            ))}
          </div>
        </fieldset>

        <ol className="md-steps-edit">
          {routine.steps.map((s, i) => (
            <li key={s.id} className="md-step-edit">
              <div className="list__line">
                <strong>{i + 1}.</strong>
                <label className="sr-only" htmlFor={`step-${s.id}`}>
                  {L(md.stepText)} {i + 1}
                </label>
                <input
                  id={`step-${s.id}`}
                  className="text-input md-step-edit__text"
                  placeholder={L(md.stepText)}
                  value={s.text[lang]}
                  onChange={(e) => setStep(i, { text: { ...s.text, [lang]: e.target.value } })}
                  autoComplete="off"
                />
                <button type="button" data-scan className="bar-btn" aria-label={`${L(md.moveUp)} ${i + 1}`} disabled={i === 0} onClick={() => moveStep(i, -1)}>
                  ↑
                </button>
                <button type="button" data-scan className="bar-btn" aria-label={`${L(md.moveDown)} ${i + 1}`} disabled={i === routine.steps.length - 1} onClick={() => moveStep(i, 1)}>
                  ↓
                </button>
                <button
                  type="button"
                  data-scan
                  className="bar-btn"
                  aria-label={`${L(md.remove)} ${i + 1}`}
                  disabled={routine.steps.length === 1}
                  onClick={() => setRoutine({ ...routine, steps: routine.steps.filter((x) => x.id !== s.id) })}
                >
                  ✕
                </button>
              </div>
              <PhotoPicker value={s.photo} onChange={(photo) => setStep(i, { photo })} />
              {ENABLED_LANGS.map((l) => (
                <VoiceRecorder key={l} lang={l} value={s.recording?.[l]} onChange={(b) => setStep(i, { recording: { ...s.recording, [l]: b } })} />
              ))}
              <div className="choice-row" role="group" aria-label={L(md.timer)}>
                <span className="field-label">⏱ {L(md.timer)}</span>
                {TIMER_OPTIONS.map((sec) => (
                  <button
                    key={sec}
                    type="button"
                    data-scan
                    className="choice"
                    aria-pressed={(s.timerSeconds ?? 0) === sec}
                    onClick={() => setStep(i, { timerSeconds: sec || undefined })}
                  >
                    {!sec ? L(md.noTimer) : sec < 60 ? `${sec} ${L(md.sec)}` : `${sec / 60} ${L(md.min)}`}
                  </button>
                ))}
              </div>
            </li>
          ))}
        </ol>
        <button type="button" data-scan className="bar-btn" onClick={() => setRoutine({ ...routine, steps: [...routine.steps, blankStep()] })}>
          ➕ {L(md.addStep)}
        </button>

        <button type="button" data-scan className="bar-btn" onClick={() => (valid() ? setPreview(0) : setError(true))}>
          👁 {L(md.preview)}
        </button>

        <p className="field-label">{L(md.userAgrees)}</p>
        <button type="submit" data-scan className="bar-btn bar-btn--primary">
          ✓ {L(md.saveRoutine)}
        </button>
        {error && !valid() && (
          <p className="error" role="alert">
            {L(md.needName)}
          </p>
        )}
      </form>

      {preview !== null && (
        <div className="md-preview" role="dialog" aria-modal="true" aria-label={L(md.preview)}>
          <button type="button" data-scan className="bar-btn md-preview__close" onClick={() => setPreview(null)}>
            ✕ {L(md.closePreview)}
          </button>
          <StepPlayer
            routine={cleaned()}
            index={Math.min(preview, cleaned().steps.length - 1)}
            onDone={() => (preview < cleaned().steps.length - 1 ? setPreview(preview + 1) : setPreview(null))}
            onUndo={() => setPreview(Math.max(0, preview - 1))}
            onHelp={() => undefined}
          />
        </div>
      )}
    </main>
  );
}
