import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { useLiveQuery } from 'dexie-react-hooks';
import { useSettings } from '@/core/settings/SettingsContext';
import { AppHeader } from '@/shared/components/AppHeader';
import { HelpOverlay } from '@/shared/components/HelpOverlay';
import { db, logEvent } from '@/data/db';
import { md } from './strings';
import { activeItems, isDayComplete, nowAndNext, pendingChange } from './logic';
import { acknowledgeChange, ensureSchedule, setStatus, useRoutineMap, useSchedule } from './data/repo';
import { StepVisual } from './components/StepVisual';
import type { Routine, ScheduleItem } from './types';

/** Today: what is now and what is next, without scrolling (MD-01). */
export function TodayScreen() {
  const { L, settings } = useSettings();
  const pid = settings.activeProfileId;
  const navigate = useNavigate();
  const schedule = useSchedule(pid);
  const routines = useRoutineMap(pid);
  const progress = useLiveQuery(() => db.progress.where('profileId').equals(pid).toArray(), [pid]);
  const [changeLater, setChangeLater] = useState(false);
  const [help, setHelp] = useState(false);

  useEffect(() => {
    void ensureSchedule(pid);
  }, [pid]);

  const header = <AppHeader title={`MyDay · ${L(md.today)}`} accent="var(--myday)" />;
  if (!schedule || !routines) return header;

  const known = schedule.filter((i) => routines.has(i.routineId));
  const change = pendingChange(known);
  const { now, next } = nowAndNext(known);
  const stepOfRoutine = (rid: string) => progress?.find((p) => p.routineId === rid)?.stepIndex;
  const start = (item: ScheduleItem) => navigate(`play/${item.routineId}?item=${item.id}`);

  return (
    <>
      {header}
      <main className="page md">
        {change && !changeLater ? (
          <ChangeCard
            from={routines.get(change.from.routineId)!}
            to={routines.get(change.to.routineId)!}
            reason={change.from.changeReason ? L(change.from.changeReason) : ''}
            reasonEmoji={change.from.changeReasonEmoji}
            onOk={() => {
              void acknowledgeChange(change.from.id);
              logEvent({ profileId: pid, module: 'myday', event: 'change-ok' });
            }}
            onWait={() => {
              setChangeLater(true);
              logEvent({ profileId: pid, module: 'myday', event: 'change-wait' });
            }}
            onHelp={() => setHelp(true)}
          />
        ) : (
          <div className="md-now-next">
            {now ? (
              <section className="md-card md-card--now" aria-labelledby="now-label">
                <h2 id="now-label" className="md-card__label">
                  {L(md.now)}
                </h2>
                <RoutineHeading routine={routines.get(now.routineId)!} />
                <div className="md-card__actions">
                  <button type="button" data-scan className="md-start" onClick={() => start(now)}>
                    {stepOfRoutine(now.routineId) !== undefined
                      ? `▶ ${L(md.continue)} · ${stepOfRoutine(now.routineId)! + 1}/${routines.get(now.routineId)!.steps.length}`
                      : `▶ ${L(md.start)}`}
                  </button>
                  <button type="button" data-scan className="bar-btn" onClick={() => setStatus(now.id, 'skipped')}>
                    ⏭ {L(md.skip)}
                  </button>
                </div>
              </section>
            ) : (
              <p className="md-card md-empty">{isDayComplete(known) ? `✅ ${L(md.dayComplete)}` : L(md.noPlan)}</p>
            )}
            {next && (
              <section className="md-card md-card--next" aria-labelledby="next-label">
                <h2 id="next-label" className="md-card__label">
                  {L(md.next)}
                </h2>
                <RoutineHeading routine={routines.get(next.routineId)!} small />
              </section>
            )}
          </div>
        )}

        <section aria-label={L(md.later)}>
          <ol className="md-plan">
            {activeItems(known).map((item) => {
              const r = routines.get(item.routineId)!;
              return (
                <li key={item.id} className={`md-plan__row md-plan__row--${item.status} ${item.id === now?.id ? 'is-now' : ''}`}>
                  <StepVisual photo={r.steps[0]?.photo} emoji={r.emoji} size="sm" />
                  <span className="md-plan__title">{L(r.title)}</span>
                  {item.status === 'done' && <span className="md-tag md-tag--done">✓ {L(md.doneMark)}</span>}
                  {item.status === 'skipped' && (
                    <>
                      <span className="md-tag">{L(md.notDone)}</span>
                      <button type="button" data-scan className="bar-btn" onClick={() => setStatus(item.id, 'todo')}>
                        {L(md.doNow)}
                      </button>
                    </>
                  )}
                  {item.id === now?.id && <span className="md-tag md-tag--now">{L(md.now)}</span>}
                </li>
              );
            })}
          </ol>
        </section>

        <p className="md-links">
          <Link to="first-then" data-scan className="bar-btn">
            ☝ {L(md.firstThen)}
          </Link>
          <Link to="edit" data-scan className="bar-btn">
            ✎ {L(md.editPlan)}
          </Link>
        </p>
      </main>
      {help && <HelpOverlay message={L(md.needHelp)} closeLabel={L(md.backToStep)} onClose={() => setHelp(false)} />}
    </>
  );
}

function RoutineHeading({ routine, small }: { routine: Routine; small?: boolean }) {
  const { L } = useSettings();
  return (
    <div className={`md-routine ${small ? 'md-routine--small' : ''}`}>
      <StepVisual photo={routine.steps[0]?.photo} emoji={routine.emoji} size={small ? 'sm' : 'md'} />
      <span className="md-routine__title">{L(routine.title)}</span>
      <span className="md-routine__steps">
        {routine.steps.length} {L(md.steps)}
      </span>
    </div>
  );
}

/** Calm change card: old crossed out, new shown, picture reason; waits for the user (MD-10). */
function ChangeCard({
  from,
  to,
  reason,
  reasonEmoji,
  onOk,
  onWait,
  onHelp,
}: {
  from: Routine;
  to: Routine;
  reason: string;
  reasonEmoji?: string;
  onOk: () => void;
  onWait: () => void;
  onHelp: () => void;
}) {
  const { L } = useSettings();
  return (
    <section className="md-card md-change" aria-labelledby="change-title">
      <h2 id="change-title" className="md-change__title">
        🔄 {L(md.changeTitle)}
      </h2>
      <div className="md-change__swap">
        <div className="md-change__old">
          <StepVisual emoji={from.emoji} size="md" />
          <s>{L(from.title)}</s>
        </div>
        <span className="md-change__arrow" aria-label={L(md.instead)}>
          →
        </span>
        <div className="md-change__new">
          <StepVisual emoji={to.emoji} size="md" />
          <strong>{L(to.title)}</strong>
        </div>
      </div>
      {reason && (
        <p className="md-change__reason">
          <span aria-hidden="true">{reasonEmoji}</span> {reason}
        </p>
      )}
      <div className="md-card__actions">
        <button type="button" data-scan className="md-start" onClick={onOk}>
          ✓ {L(md.ok)}
        </button>
        <button type="button" data-scan className="bar-btn" onClick={onWait}>
          ⏳ {L(md.wait)}
        </button>
        <button type="button" data-scan className="bar-btn" onClick={onHelp}>
          🙋 {L(md.help)}
        </button>
      </div>
    </section>
  );
}
