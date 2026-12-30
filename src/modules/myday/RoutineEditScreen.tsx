import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import { ArrowDown, ArrowUp, Check, Eye, Plus, Trash2, X } from 'lucide-react';
import { useSettings } from '@/core/settings/SettingsContext';
import { TopBar } from '@/shared/ui/TopBar';
import { Pictogram } from '@/shared/ui/Pictogram';
import { EditLock } from '@/shared/components/EditLock';
import { PictureField } from '@/shared/components/PictureField';
import { VoiceRecorder } from '@/shared/components/VoiceRecorder';
import { ENABLED_LANGS } from '@/config';
import { db, logEvent } from '@/data/db';
import { uid } from '@/shared/media';
import { md } from './strings';
import { saveRoutine } from './data/repo';
import { ROUTINE_SYMBOLS, TIMER_OPTIONS } from './data/presets';
import { StepPlayer } from './components/StepPlayer';
import type { Routine, RoutineStep } from './types';

/**
 * Create or edit a routine with the user (MD-06): steps with a symbol or
 * photo, own voice and optional timer; preview as the user; save only when
 * the user agrees. Works offline.
 */
export function RoutineEditScreen() {
  const { L } = useSettings();
  return (
    <>
      <TopBar title={L(md.routineEditor)} sub="MyDay" back="/myday/edit" />
      <EditLock>
        <RoutineForm />
      </EditLock>
    </>
  );
}

const blankStep = (): RoutineStep => ({ id: uid(), text: { en: '' } });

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
      setRoutine({ id: uid(), title: { en: '' }, symbol: ROUTINE_SYMBOLS[0], steps: [blankStep()], source: 'custom', profileId: pid, updatedAt: Date.now() });
      return;
    }
    void db.routines.get(id).then((r) => (r ? setRoutine(r) : navigate('/myday/edit', { replace: true })));
  }, [id, pid, navigate]);

  if (!routine) return null;

  const lang = settings.lang;
  const setStep = (i: number, patch: Partial<RoutineStep>) => setRoutine({ ...routine, steps: routine.steps.map((s, n) => (n === i ? { ...s, ...patch } : s)) });
  const moveStep = (i: number, dir: -1 | 1) => {
    const steps = [...routine.steps];
    [steps[i], steps[i + dir]] = [steps[i + dir], steps[i]];
    setRoutine({ ...routine, steps });
  };
  const cleaned = (): Routine => ({
    ...routine,
    title: { ...routine.title, en: routine.title.en.trim() },
    steps: routine.steps.filter((s) => s.text.en.trim()).map((s) => ({ ...s, text: { ...s.text, en: s.text.en.trim() } })),
  });
  const valid = () => {
    const c = cleaned();
    return !!c.title.en && c.steps.length > 0;
  };
  const timerLabel = (sec: number) => (!sec ? L(md.noTimer) : sec < 60 ? `${sec} ${L(md.sec)}` : `${sec / 60} ${L(md.min)}`);

  return (
    <main className="page page--narrow">
      <form
        className="stack stack--lg"
        onSubmit={async (e) => {
          e.preventDefault();
          if (!valid()) return setError(true);
          await saveRoutine(cleaned());
          logEvent({ profileId: pid, module: 'myday', event: 'routine-saved', data: { steps: cleaned().steps.length } });
          navigate('/myday/edit');
        }}
      >
        <section className="card card--lg stack">
          <label className="field">
            <span className="field__label">{L(md.routineName)}</span>
            <input
              id="routine-name"
              className="input"
              value={routine.title[lang] ?? ''}
              onChange={(e) => setRoutine({ ...routine, title: { ...routine.title, [lang]: e.target.value } })}
              autoComplete="off"
            />
          </label>
          <div className="field">
            <span className="field__label">{L(md.picture)}</span>
            <div className="chips">
              {ROUTINE_SYMBOLS.map((k) => (
                <button key={k} type="button" data-scan className="chip-btn chip-btn--icon" aria-pressed={routine.symbol === k} aria-label={k.replaceAll('-', ' ')} onClick={() => setRoutine({ ...routine, symbol: k, emoji: undefined })}>
                  <Pictogram symbol={k} size="sm" />
                </button>
              ))}
            </div>
          </div>
        </section>

        <ol className="stack md-steps-edit">
          {routine.steps.map((s, i) => (
            <li key={s.id} className="card stack">
              <div className="row row--between">
                <span className="badge badge--accent">
                  {L(md.stepN)} {i + 1}
                </span>
                <span className="list__actions">
                  <button type="button" data-scan className="icon-btn" aria-label={`${L(md.moveUp)} ${i + 1}`} disabled={i === 0} onClick={() => moveStep(i, -1)}>
                    <ArrowUp />
                  </button>
                  <button type="button" data-scan className="icon-btn" aria-label={`${L(md.moveDown)} ${i + 1}`} disabled={i === routine.steps.length - 1} onClick={() => moveStep(i, 1)}>
                    <ArrowDown />
                  </button>
                  <button
                    type="button"
                    data-scan
                    className="icon-btn"
                    aria-label={`${L(md.remove)} ${i + 1}`}
                    disabled={routine.steps.length === 1}
                    onClick={() => setRoutine({ ...routine, steps: routine.steps.filter((x) => x.id !== s.id) })}
                  >
                    <Trash2 />
                  </button>
                </span>
              </div>
              <label className="field">
                <span className="field__label">{L(md.stepText)}</span>
                <input id={`step-${s.id}`} className="input" value={s.text[lang] ?? ''} onChange={(e) => setStep(i, { text: { ...s.text, [lang]: e.target.value } })} autoComplete="off" />
              </label>
              <div className="field">
                <span className="field__label">{L(md.picture)}</span>
                <PictureField symbol={s.symbol} photo={s.photo} emoji={s.emoji} hint={s.text.en} onChange={(v) => setStep(i, { ...v, emoji: undefined })} />
              </div>
              <div className="field">
                <span className="field__label">{L(md.voice)}</span>
                {ENABLED_LANGS.map((l) => (
                  <VoiceRecorder key={l} lang={l} value={s.recording?.[l]} onChange={(b) => setStep(i, { recording: { ...s.recording, [l]: b } })} />
                ))}
              </div>
              <div className="field">
                <span className="field__label">{L(md.timer)}</span>
                <div className="segmented" role="group" aria-label={L(md.timer)}>
                  {TIMER_OPTIONS.map((sec) => (
                    <button key={sec} type="button" data-scan aria-pressed={(s.timerSeconds ?? 0) === sec} onClick={() => setStep(i, { timerSeconds: sec || undefined })}>
                      {timerLabel(sec)}
                    </button>
                  ))}
                </div>
              </div>
            </li>
          ))}
        </ol>
        <button type="button" data-scan className="btn btn--secondary" onClick={() => setRoutine({ ...routine, steps: [...routine.steps, blankStep()] })}>
          <Plus /> {L(md.addStep)}
        </button>

        <div className="card stack">
          <p className="banner banner--info small">{L(md.userAgrees)}</p>
          <div className="row">
            <button type="button" data-scan className="btn btn--secondary btn--lg" onClick={() => (valid() ? setPreview(0) : setError(true))}>
              <Eye /> {L(md.preview)}
            </button>
            <button type="submit" data-scan className="btn btn--primary btn--lg grow">
              <Check /> {L(md.saveRoutine)}
            </button>
          </div>
          {error && !valid() && (
            <p className="error" role="alert">
              {L(md.needName)}
            </p>
          )}
        </div>
      </form>

      {preview !== null && (
        <div className="md-immersive md-immersive--overlay" role="dialog" aria-modal="true" aria-label={L(md.preview)}>
          <header className="md-immersive__bar">
            <span className="badge badge--warning">{L(md.preview)}</span>
            <h2 className="grow h3">{cleaned().title.en}</h2>
            <button type="button" data-scan className="btn btn--secondary btn--sm" onClick={() => setPreview(null)}>
              <X /> {L(md.closePreview)}
            </button>
          </header>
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
