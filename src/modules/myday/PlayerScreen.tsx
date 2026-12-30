import { useEffect, useState } from 'react';
import { Navigate, useNavigate, useParams, useSearchParams } from 'react-router';
import { useLiveQuery } from 'dexie-react-hooks';
import { Pause, Play, Undo2 } from 'lucide-react';
import { useSettings } from '@/core/settings/SettingsContext';
import { HelpOverlay } from '@/shared/components/HelpOverlay';
import { Pictogram } from '@/shared/ui/Pictogram';
import { db, logEvent } from '@/data/db';
import { md } from './strings';
import { clampStep, nowAndNext } from './logic';
import { clearProgress, getProgress, saveProgress, setStatus, useRoutineMap, useSchedule } from './data/repo';
import { StepPlayer } from './components/StepPlayer';
import { RoutinePicture } from './components/RoutineCard';

/**
 * Runs one routine full screen. Progress is saved after every step, so closing
 * the app or restarting the phone resumes at the same step (MD-04).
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

  if (routines && !routine) return <Navigate to="/myday" replace />;
  if (!routine || index === null) return null;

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

  const pause = () => {
    void saveProgress(pid, routine.id, index, true);
    logEvent({ profileId: pid, module: 'myday', event: 'pause', data: { routine: routine.id, step: index } });
    navigate('/myday');
  };

  // Next activity, for the finish screen (schedule already shows this one as done).
  const upNext = schedule && nowAndNext(schedule.filter((i) => i.id !== itemId && routines?.has(i.routineId))).now;
  const upNextRoutine = upNext && routines?.get(upNext.routineId);
  const thenReward = firstThen?.firstRoutineId === routine.id ? firstThen : undefined;

  return (
    <div className="md-immersive">
      <header className="md-immersive__bar">
        <span className="pict-tile">
          <RoutinePicture routine={routine} size="xs" />
        </span>
        <h1 className="grow h3">{L(routine.title)}</h1>
        {!finished && (
          <button type="button" data-scan className="btn btn--secondary btn--sm" onClick={pause}>
            <Pause /> {L(md.pause)}
          </button>
        )}
      </header>

      {finished ? (
        <main className="md-finish" aria-live="polite">
          <Pictogram symbol="good" size="xl" />
          <div className="stack stack--sm center">
            <p className="h1">{L(md.wellDone)}</p>
            <p className="lead">
              {L(md.youFinished)}: {L(routine.title)}
            </p>
          </div>
          {thenReward && (
            <div className="card card--accent md-finish__then">
              <span className="card__eyebrow">{L(md.thenNow)}</span>
              <div className="card__head">
                <Pictogram symbol={thenReward.thenSymbol} emoji={thenReward.thenEmoji} size="lg" />
                <strong className="h2">{L(thenReward.thenLabel)}</strong>
              </div>
            </div>
          )}
          <div className="stack md-finish__actions">
            {upNext && upNextRoutine && (
              <button
                type="button"
                data-scan
                className="btn btn--primary btn--lg btn--block"
                onClick={() => {
                  setFinished(false);
                  setIndex(null);
                  navigate(`/myday/play/${upNext.routineId}?item=${upNext.id}`, { replace: true });
                }}
              >
                <Play /> {L(md.startNext)}: {L(upNextRoutine.title)}
              </button>
            )}
            <button type="button" data-scan className="btn btn--secondary btn--lg btn--block" onClick={() => navigate('/myday')}>
              {L(md.backToToday)}
            </button>
            <button type="button" data-scan className="btn btn--ghost" onClick={onUndo}>
              <Undo2 /> {L(md.undo)}
            </button>
          </div>
        </main>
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
      {help && <HelpOverlay message={L(md.needHelp)} closeLabel={L(md.backToStep)} onClose={() => setHelp(false)} />}
    </div>
  );
}
