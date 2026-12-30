import { useEffect, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router';
import { useLiveQuery } from 'dexie-react-hooks';
import { useSettings } from '@/core/settings/SettingsContext';
import { AppHeader } from '@/shared/components/AppHeader';
import { HelpOverlay } from '@/shared/components/HelpOverlay';
import { db, logEvent } from '@/data/db';
import { md } from './strings';
import { clampStep, nowAndNext } from './logic';
import { clearProgress, getProgress, saveProgress, setStatus, useRoutineMap, useSchedule } from './data/repo';
import { StepPlayer } from './components/StepPlayer';
import { StepVisual } from './components/StepVisual';

/**
 * Runs one routine. Progress is saved after every step, so closing the app or
 * restarting the phone resumes at the same step (MD-04).
 */
export function PlayerScreen() {
  const { L, settings } = useSettings();
  const pid = settings.activeProfileId;
  const navigate = useNavigate();
  const { routineId = '' } = useParams();
  const [params] = useSearchParams();
  const itemId = params.get('item');
  const routines = useRoutineMap(pid);
  const schedule = useSchedule(pid);
  const firstThen = useLiveQuery(() => db.firstThen.get(pid), [pid]);
  const routine = routines?.get(routineId);
  const [index, setIndex] = useState<number | null>(null);
  const [finished, setFinished] = useState(false);
  const [help, setHelp] = useState(false);

  // Resume where the user stopped.
  useEffect(() => {
    if (!routine || index !== null) return;
    void getProgress(pid, routine.id).then((p) => {
      const start = clampStep(p?.stepIndex ?? 0, routine.steps.length);
      setIndex(start);
      void saveProgress(pid, routine.id, start, false);
      logEvent({ profileId: pid, module: 'myday', event: p ? 'resume' : 'start', data: { routine: routine.id, step: start } });
    });
  }, [routine, index, pid]);

  const header = <AppHeader title={routine ? L(routine.title) : 'MyDay'} accent="var(--myday)" />;
  if (routines && !routine)
    return (
      <>
        {header}
        <main className="page">
          <button type="button" data-scan className="bar-btn" onClick={() => navigate('/myday')}>
            ← {L(md.backToToday)}
          </button>
        </main>
      </>
    );
  if (!routine || index === null) return header;

  const last = routine.steps.length - 1;
  const go = (i: number) => {
    setIndex(i);
    void saveProgress(pid, routine.id, i, false);
  };

  const onDone = () => {
    logEvent({ profileId: pid, module: 'myday', event: 'step-done', data: { routine: routine.id, step: index } });
    if (index < last) return go(index + 1);
    setFinished(true);
    void clearProgress(pid, routine.id);
    if (itemId) void setStatus(itemId, 'done');
    logEvent({ profileId: pid, module: 'myday', event: 'complete', data: { routine: routine.id } });
  };

  const onUndo = () => {
    if (finished) {
      setFinished(false);
      if (itemId) void setStatus(itemId, 'todo');
      return go(last);
    }
    if (index > 0) go(index - 1);
  };

  // Next activity, for the finish screen (schedule already shows this one as done).
  const upNext = schedule && nowAndNext(schedule.filter((i) => i.id !== itemId && routines?.has(i.routineId))).now;
  const thenReward = firstThen?.firstRoutineId === routine.id ? firstThen : undefined;

  return (
    <>
      {header}
      <main className="page md">
        {finished ? (
          <section className="md-card md-finish" aria-live="polite">
            <StepVisual emoji="✅" size="md" />
            <p className="md-finish__title">
              {L(md.wellDone)}: {L(routine.title)}
            </p>
            {thenReward && (
              <p className="md-finish__then">
                {L(md.thenNow)}: <span aria-hidden="true">{thenReward.thenEmoji}</span> <strong>{L(thenReward.thenLabel)}</strong>
              </p>
            )}
            <div className="md-card__actions">
              {upNext && (
                <button
                  type="button"
                  data-scan
                  className="md-start"
                  onClick={() => {
                    setFinished(false);
                    setIndex(null);
                    navigate(`/myday/play/${upNext.routineId}?item=${upNext.id}`, { replace: true });
                  }}
                >
                  ▶ {L(md.startNext)}: {L(routines!.get(upNext.routineId)!.title)}
                </button>
              )}
              <button type="button" data-scan className="bar-btn" onClick={() => navigate('/myday')}>
                ← {L(md.backToToday)}
              </button>
              <button type="button" data-scan className="bar-btn" onClick={onUndo}>
                ↶ {L(md.undo)}
              </button>
            </div>
          </section>
        ) : (
          <StepPlayer
            routine={routine}
            index={index}
            onDone={onDone}
            onUndo={onUndo}
            onHelp={() => {
              setHelp(true);
              logEvent({ profileId: pid, module: 'myday', event: 'help', data: { routine: routine.id, step: index } });
            }}
            onPause={() => {
              void saveProgress(pid, routine.id, index, true);
              logEvent({ profileId: pid, module: 'myday', event: 'pause', data: { routine: routine.id, step: index } });
              navigate('/myday');
            }}
            onSkip={
              itemId
                ? () => {
                    void setStatus(itemId, 'skipped');
                    logEvent({ profileId: pid, module: 'myday', event: 'skip', data: { routine: routine.id, step: index } });
                    navigate('/myday');
                  }
                : undefined
            }
          />
        )}
      </main>
      {help && <HelpOverlay message={L(md.needHelp)} closeLabel={L(md.backToStep)} onClose={() => setHelp(false)} />}
    </>
  );
}
