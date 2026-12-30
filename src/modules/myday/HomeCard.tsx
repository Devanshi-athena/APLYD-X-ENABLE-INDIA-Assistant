import { useEffect } from 'react';
import './myday.css';
import { Link, useNavigate } from 'react-router';
import { ArrowRight, Play } from 'lucide-react';
import { useSettings } from '@/core/settings/SettingsContext';
import { Pictogram } from '@/shared/ui/Pictogram';
import { md } from './strings';
import { activeItems, isDayComplete, nowAndNext } from './logic';
import { ensureSchedule, useRoutineMap, useSchedule } from './data/repo';
import { RoutinePicture } from './components/RoutineCard';

/** Home: what to do now, with one-tap start, and today's progress. */
export default function MyDayHomeCard() {
  const { L, settings } = useSettings();
  const pid = settings.activeProfileId;
  const navigate = useNavigate();
  const schedule = useSchedule(pid);
  const routines = useRoutineMap(pid);

  useEffect(() => {
    void ensureSchedule(pid);
  }, [pid]);

  if (!schedule || !routines) return <div className="card" style={{ minHeight: '8rem' }} aria-busy="true" />;
  const known = schedule.filter((i) => routines.has(i.routineId));
  const plan = activeItems(known);
  const done = plan.filter((i) => i.status === 'done').length;
  const { now, next } = nowAndNext(known);
  const r = now && routines.get(now.routineId);

  return (
    <section className="card card--accent" aria-labelledby="md-home-title">
      <div className="row row--between">
        <h2 id="md-home-title" className="card__eyebrow">
          MyDay · {L(md.now)}
        </h2>
        <Link to="/myday" data-scan className="btn btn--ghost btn--sm">
          {done}/{plan.length} {L(md.doneOf)} <ArrowRight />
        </Link>
      </div>
      {r && now ? (
        <>
          <div className="card__head">
            <span className="pict-tile">
              <RoutinePicture routine={r} size="md" />
            </span>
            <div className="grow">
              <p className="card__title">{L(r.title)}</p>
              {next && routines.get(next.routineId) && (
                <p className="muted small">
                  {L(md.next)}: {L(routines.get(next.routineId)!.title)}
                </p>
              )}
            </div>
          </div>
          <button type="button" data-scan className="btn btn--primary btn--lg" onClick={() => navigate(`/myday/play/${now.routineId}?item=${now.id}`)}>
            <Play /> {L(md.start)}
          </button>
        </>
      ) : (
        <div className="card__head">
          <Pictogram symbol="good" size="md" />
          <p className="card__title">{isDayComplete(known) ? L(md.dayComplete) : L(md.noPlan)}</p>
        </div>
      )}
    </section>
  );
}
