import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { useLiveQuery } from 'dexie-react-hooks';
import { ArrowRight, Check, Hand, Hourglass, Pencil, Play, Repeat, SkipForward, Sparkles } from 'lucide-react';
import { useSettings } from '@/core/settings/SettingsContext';
import { TopBar } from '@/shared/ui/TopBar';
import { Pictogram } from '@/shared/ui/Pictogram';
import { HelpOverlay } from '@/shared/components/HelpOverlay';
import { db, logEvent } from '@/data/db';
import { md } from './strings';
import { activeItems, isDayComplete, nowAndNext, pendingChange } from './logic';
import { acknowledgeChange, ensureSchedule, setStatus, useRoutineMap, useSchedule } from './data/repo';
import { RoutineHeading, RoutinePicture } from './components/RoutineCard';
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

  const top = (
    <TopBar
      title="MyDay"
      sub={new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })}
      actions={
        <>
          <Link to="first-then" data-scan className="icon-btn" aria-label={L(md.firstThen)}>
            <Sparkles />
          </Link>
          <Link to="edit" data-scan className="icon-btn" aria-label={L(md.editPlan)}>
            <Pencil />
          </Link>
        </>
      }
    />
  );
  if (!schedule || !routines) return top;

  const known = schedule.filter((i) => routines.has(i.routineId));
  const plan = activeItems(known);
  const change = pendingChange(known);
  const { now, next } = nowAndNext(known);
  const doneCount = plan.filter((i) => i.status === 'done').length;
  const stepOfRoutine = (rid: string) => progress?.find((p) => p.routineId === rid)?.stepIndex;
  const start = (item: ScheduleItem) => navigate(`play/${item.routineId}?item=${item.id}`);

  return (
    <>
      {top}
      <main className="page md">
        {plan.length > 0 && (
          <div className="md-summary">
            <div className="progress grow" aria-hidden="true">
              <div className="progress__fill" style={{ width: `${(doneCount / plan.length) * 100}%` }} />
            </div>
            <span className="small muted">
              {doneCount}/{plan.length} {L(md.doneOf)}
            </span>
          </div>
        )}

        {change && !changeLater ? (
          <ChangeCard
            from={routines.get(change.from.routineId)!}
            to={routines.get(change.to.routineId)!}
            reason={change.from.changeReason ? L(change.from.changeReason) : ''}
            reasonSymbol={change.from.changeReasonSymbol}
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
        ) : now ? (
          <section className="card card--lg card--accent md-now" aria-labelledby="now-label">
            <h2 id="now-label" className="card__eyebrow">
              {L(md.now)}
            </h2>
            <div className="md-now__body">
              <span className="pict-tile">
                <RoutinePicture routine={routines.get(now.routineId)!} size="lg" />
              </span>
              <div className="stack stack--sm grow">
                <p className="h2">{L(routines.get(now.routineId)!.title)}</p>
                <p className="muted">
                  {routines.get(now.routineId)!.steps.length} {L(md.steps)}
                </p>
              </div>
            </div>
            <div className="row row--nowrap">
              <button type="button" data-scan className="btn btn--primary btn--lg grow" onClick={() => start(now)}>
                <Play />
                {stepOfRoutine(now.routineId) !== undefined
                  ? `${L(md.continue)} · ${stepOfRoutine(now.routineId)! + 1}/${routines.get(now.routineId)!.steps.length}`
                  : L(md.start)}
              </button>
              <button type="button" data-scan className="btn btn--secondary btn--lg" onClick={() => setStatus(now.id, 'skipped')}>
                <SkipForward /> {L(md.skip)}
              </button>
            </div>
          </section>
        ) : (
          <section className="card card--lg center md-complete">
            {isDayComplete(known) ? (
              <>
                <Pictogram symbol="good" size="lg" />
                <p className="h2">{L(md.dayComplete)}</p>
                <p className="muted">{L(md.dayCompleteSub)}</p>
              </>
            ) : (
              <p className="muted">{L(md.noPlan)}</p>
            )}
          </section>
        )}

        {next && !(change && !changeLater) && (
          <section className="card md-next" aria-labelledby="next-label">
            <h2 id="next-label" className="card__eyebrow">
              {L(md.next)}
            </h2>
            <RoutineHeading routine={routines.get(next.routineId)!} size="sm" />
          </section>
        )}

        <section className="section" aria-labelledby="plan-label">
          <h2 id="plan-label" className="section__title">
            {L(md.plan)}
          </h2>
          <ol className="list md-timeline">
            {plan.map((item) => {
              const r = routines.get(item.routineId)!;
              const isNow = item.id === now?.id;
              return (
                <li key={item.id} className={`list__item md-timeline__item is-${item.status} ${isNow ? 'is-now' : ''}`}>
                  <span className="md-timeline__dot" aria-hidden="true">
                    {item.status === 'done' && <Check />}
                    {item.status === 'skipped' && <SkipForward />}
                  </span>
                  <RoutinePicture routine={r} size="sm" />
                  <span className="list__body">
                    <span className="list__title">{L(r.title)}</span>
                    <span className="list__sub">
                      {r.steps.length} {L(md.steps)}
                    </span>
                  </span>
                  {item.status === 'done' && <span className="badge badge--success">{L(md.doneMark)}</span>}
                  {isNow && <span className="badge badge--solid">{L(md.now)}</span>}
                  {item.status === 'skipped' && (
                    <button type="button" data-scan className="btn btn--soft btn--sm" onClick={() => setStatus(item.id, 'todo')}>
                      <Repeat /> {L(md.doNow)}
                    </button>
                  )}
                </li>
              );
            })}
          </ol>
        </section>

        <Link to="first-then" data-scan className="card card--link md-ft-link">
          <div className="card__head">
            <span className="list__icon" aria-hidden="true">
              <Sparkles />
            </span>
            <span className="grow card__title">{L(md.firstThen)}</span>
            <ArrowRight className="list__chev" aria-hidden="true" />
          </div>
        </Link>
      </main>
      {help && <HelpOverlay message={L(md.needHelp)} closeLabel={L(md.backToStep)} onClose={() => setHelp(false)} />}
    </>
  );
}

/** Calm change card: old crossed out, new shown, picture reason; waits for the user (MD-10). */
function ChangeCard({
  from,
  to,
  reason,
  reasonSymbol,
  onOk,
  onWait,
  onHelp,
}: {
  from: Routine;
  to: Routine;
  reason: string;
  reasonSymbol?: string;
  onOk: () => void;
  onWait: () => void;
  onHelp: () => void;
}) {
  const { L } = useSettings();
  return (
    <section className="card card--lg card--warning md-change" aria-labelledby="change-title">
      <h2 id="change-title" className="h2 row">
        <Repeat aria-hidden="true" /> {L(md.changeTitle)}
      </h2>
      <div className="md-change__swap">
        <div className="md-change__old">
          <RoutinePicture routine={from} size="md" />
          <s>{L(from.title)}</s>
        </div>
        <ArrowRight aria-label={L(md.instead)} className="md-change__arrow" />
        <div className="md-change__new">
          <RoutinePicture routine={to} size="md" />
          <strong>{L(to.title)}</strong>
        </div>
      </div>
      {reason && (
        <p className="md-change__reason">
          <Pictogram symbol={reasonSymbol} size="sm" /> {reason}
        </p>
      )}
      <div className="md-change__actions">
        <button type="button" data-scan className="btn btn--primary btn--lg" onClick={onOk}>
          <Check /> {L(md.ok)}
        </button>
        <button type="button" data-scan className="btn btn--secondary btn--lg" onClick={onWait}>
          <Hourglass /> {L(md.wait)}
        </button>
        <button type="button" data-scan className="btn btn--secondary btn--lg" onClick={onHelp}>
          <Hand /> {L(md.help)}
        </button>
      </div>
    </section>
  );
}
