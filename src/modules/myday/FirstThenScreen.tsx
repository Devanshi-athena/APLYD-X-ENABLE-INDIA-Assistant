import { useEffect } from 'react';
import { useNavigate } from 'react-router';
import { useLiveQuery } from 'dexie-react-hooks';
import { ArrowRight, Play } from 'lucide-react';
import { useSettings } from '@/core/settings/SettingsContext';
import { TopBar } from '@/shared/ui/TopBar';
import { Pictogram } from '@/shared/ui/Pictogram';
import { db } from '@/data/db';
import { md } from './strings';
import { activeItems, nowAndNext } from './logic';
import { useRoutineMap, useSchedule } from './data/repo';
import { THEN_OPTIONS } from './data/presets';
import { RoutinePicture } from './components/RoutineCard';

/** First–Then board. The user chooses what comes after (choice and control). */
export function FirstThenScreen() {
  const { L, settings } = useSettings();
  const pid = settings.activeProfileId;
  const navigate = useNavigate();
  const schedule = useSchedule(pid);
  const routines = useRoutineMap(pid);
  const board = useLiveQuery(() => db.firstThen.get(pid).then((b) => b ?? null), [pid]);

  const todo = schedule && routines ? activeItems(schedule).filter((i) => i.status === 'todo' && routines.has(i.routineId)) : [];
  const now = schedule ? nowAndNext(schedule).now : undefined;

  // Default: FIRST = what is "now", THEN = the first option.
  useEffect(() => {
    if (board === null && now) {
      void db.firstThen.put({ profileId: pid, firstRoutineId: now.routineId, thenLabel: THEN_OPTIONS[0].label, thenSymbol: THEN_OPTIONS[0].symbol });
    }
  }, [board, now, pid]);

  const top = <TopBar title={L(md.firstThen)} back="/myday" />;
  if (!board || !routines) return top;

  const first = routines.get(board.firstRoutineId);
  const firstItem = todo.find((i) => i.routineId === board.firstRoutineId);

  return (
    <>
      {top}
      <main className="page">
        <div className="md-ft">
          <section className="md-ft__card md-ft__card--first" aria-labelledby="ft-first">
            <h2 id="ft-first" className="md-ft__label">
              {L(md.first)}
            </h2>
            {first && <RoutinePicture routine={first} size="xl" />}
            <p className="md-ft__name">{first ? L(first.title) : '—'}</p>
            {first && (
              <button type="button" data-scan className="btn btn--primary btn--lg" onClick={() => navigate(`/myday/play/${first.id}${firstItem ? `?item=${firstItem.id}` : ''}`)}>
                <Play /> {L(md.start)}
              </button>
            )}
          </section>
          <ArrowRight className="md-ft__arrow" aria-hidden="true" />
          <section className="md-ft__card md-ft__card--then" aria-labelledby="ft-then">
            <h2 id="ft-then" className="md-ft__label">
              {L(md.then)}
            </h2>
            <Pictogram symbol={board.thenSymbol} emoji={board.thenEmoji} size="xl" />
            <p className="md-ft__name">{L(board.thenLabel)}</p>
          </section>
        </div>

        <fieldset className="field section">
          <legend className="section__title">{L(md.chooseThen)}</legend>
          <div className="chips">
            {THEN_OPTIONS.map((o) => (
              <button
                key={o.id}
                type="button"
                data-scan
                className="chip-btn"
                aria-pressed={board.thenLabel.en === o.label.en}
                onClick={() => db.firstThen.put({ ...board, thenLabel: o.label, thenSymbol: o.symbol, thenEmoji: undefined })}
              >
                <Pictogram symbol={o.symbol} size="sm" /> {L(o.label)}
              </button>
            ))}
          </div>
        </fieldset>

        {todo.length > 1 && (
          <fieldset className="field section">
            <legend className="section__title">{L(md.chooseFirst)}</legend>
            <div className="chips">
              {todo.map((i) => {
                const r = routines.get(i.routineId)!;
                return (
                  <button key={i.id} type="button" data-scan className="chip-btn" aria-pressed={board.firstRoutineId === r.id} onClick={() => db.firstThen.put({ ...board, firstRoutineId: r.id })}>
                    <RoutinePicture routine={r} size="sm" /> {L(r.title)}
                  </button>
                );
              })}
            </div>
          </fieldset>
        )}
      </main>
    </>
  );
}
