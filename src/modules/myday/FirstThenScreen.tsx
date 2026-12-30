import { useEffect } from 'react';
import { useNavigate } from 'react-router';
import { useLiveQuery } from 'dexie-react-hooks';
import { useSettings } from '@/core/settings/SettingsContext';
import { AppHeader } from '@/shared/components/AppHeader';
import { db } from '@/data/db';
import { md } from './strings';
import { activeItems, nowAndNext } from './logic';
import { useRoutineMap, useSchedule } from './data/repo';
import { THEN_OPTIONS } from './data/presets';
import { StepVisual } from './components/StepVisual';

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
      void db.firstThen.put({ profileId: pid, firstRoutineId: now.routineId, thenLabel: THEN_OPTIONS[0].label, thenEmoji: THEN_OPTIONS[0].emoji });
    }
  }, [board, now, pid]);

  const header = <AppHeader title={L(md.firstThen)} accent="var(--myday)" />;
  if (!board || !routines) return header;

  const first = routines.get(board.firstRoutineId);
  const firstItem = todo.find((i) => i.routineId === board.firstRoutineId);

  return (
    <>
      {header}
      <main className="page md">
        <div className="md-ft">
          <section className="md-ft__card md-ft__card--first" aria-labelledby="ft-first">
            <h2 id="ft-first" className="md-ft__label">
              {L(md.first)}
            </h2>
            {first && <StepVisual photo={first.steps[0]?.photo} emoji={first.emoji} size="lg" />}
            <p className="md-ft__name">{first ? L(first.title) : '—'}</p>
            {first && (
              <button
                type="button"
                data-scan
                className="md-start"
                onClick={() => navigate(`/myday/play/${first.id}${firstItem ? `?item=${firstItem.id}` : ''}`)}
              >
                ▶ {L(md.start)}
              </button>
            )}
          </section>
          <section className="md-ft__card md-ft__card--then" aria-labelledby="ft-then">
            <h2 id="ft-then" className="md-ft__label">
              {L(md.then)}
            </h2>
            <StepVisual emoji={board.thenEmoji} size="lg" />
            <p className="md-ft__name">{L(board.thenLabel)}</p>
          </section>
        </div>

        <fieldset className="field">
          <legend>{L(md.chooseThen)}</legend>
          <div className="choice-row">
            {THEN_OPTIONS.map((o) => (
              <button
                key={o.id}
                type="button"
                data-scan
                className="choice"
                aria-pressed={board.thenLabel.en === o.label.en}
                onClick={() => db.firstThen.put({ ...board, thenLabel: o.label, thenEmoji: o.emoji })}
              >
                {o.emoji} {L(o.label)}
              </button>
            ))}
          </div>
        </fieldset>

        {todo.length > 1 && (
          <fieldset className="field">
            <legend>{L(md.chooseFirst)}</legend>
            <div className="choice-row">
              {todo.map((i) => {
                const r = routines.get(i.routineId)!;
                return (
                  <button
                    key={i.id}
                    type="button"
                    data-scan
                    className="choice"
                    aria-pressed={board.firstRoutineId === r.id}
                    onClick={() => db.firstThen.put({ ...board, firstRoutineId: r.id })}
                  >
                    {r.emoji} {L(r.title)}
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
