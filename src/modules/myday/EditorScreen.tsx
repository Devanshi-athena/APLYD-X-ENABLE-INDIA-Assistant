import { useState } from 'react';
import { useNavigate } from 'react-router';
import { useSettings } from '@/core/settings/SettingsContext';
import { AppHeader } from '@/shared/components/AppHeader';
import { EditLock } from '@/shared/components/EditLock';
import { logEvent } from '@/data/db';
import { md } from './strings';
import { activeItems } from './logic';
import {
  addToPlan,
  changePlan,
  copyRoutine,
  deleteRoutine,
  movePlanItem,
  removeFromPlan,
  saveRoutine,
  startNewDay,
  useRoutines,
  useSchedule,
} from './data/repo';
import { CHANGE_REASONS } from './data/presets';
import { StepVisual } from './components/StepVisual';

/** Helper screen: today's plan and the routine library (behind the edit lock). */
export function EditorScreen() {
  const { L } = useSettings();
  return (
    <>
      <AppHeader title={L(md.editorTitle)} accent="var(--myday)" />
      <EditLock>
        <Editor />
      </EditLock>
    </>
  );
}

function Editor() {
  const { L, settings } = useSettings();
  const pid = settings.activeProfileId;
  const navigate = useNavigate();
  const schedule = useSchedule(pid);
  const routines = useRoutines(pid);
  const [changing, setChanging] = useState<{ itemId: string; toId?: string; reasonId: string } | null>(null);

  if (!schedule || !routines) return null;
  const byId = new Map(routines.map((r) => [r.id, r]));
  const plan = activeItems(schedule).filter((i) => byId.has(i.routineId));

  return (
    <main className="page md-editor">
      <section>
        <h2>{L(md.todaysPlan)}</h2>
        <ol className="list">
          {plan.map((item, n) => {
            const r = byId.get(item.routineId)!;
            const isChanging = changing?.itemId === item.id;
            return (
              <li key={item.id} className="list__row list__row--stack">
                <div className="list__line">
                  <StepVisual emoji={r.emoji} photo={r.steps[0]?.photo} size="sm" />
                  <span className="list__main">
                    {L(r.title)}
                    {item.status !== 'todo' && <span className="muted"> · {item.status === 'done' ? L(md.doneMark) : L(md.notDone)}</span>}
                  </span>
                  <button type="button" data-scan className="bar-btn" aria-label={`${L(md.moveUp)}: ${L(r.title)}`} disabled={n === 0} onClick={() => movePlanItem(pid, item.id, -1)}>
                    ↑
                  </button>
                  <button type="button" data-scan className="bar-btn" aria-label={`${L(md.moveDown)}: ${L(r.title)}`} disabled={n === plan.length - 1} onClick={() => movePlanItem(pid, item.id, 1)}>
                    ↓
                  </button>
                  {item.status === 'todo' && (
                    <button type="button" data-scan className="bar-btn" onClick={() => setChanging(isChanging ? null : { itemId: item.id, reasonId: CHANGE_REASONS[0].id })}>
                      🔄 {L(md.changePlan)}
                    </button>
                  )}
                  <button type="button" data-scan className="bar-btn" onClick={() => removeFromPlan(item.id)}>
                    ✕ {L(md.remove)}
                  </button>
                </div>

                {isChanging && (
                  <div className="md-change-form">
                    <fieldset className="field">
                      <legend>{L(md.replaceWith)}</legend>
                      <div className="choice-row">
                        {routines
                          .filter((x) => x.id !== r.id)
                          .map((x) => (
                            <button key={x.id} type="button" data-scan className="choice" aria-pressed={changing.toId === x.id} onClick={() => setChanging({ ...changing, toId: x.id })}>
                              {x.emoji} {L(x.title)}
                            </button>
                          ))}
                      </div>
                    </fieldset>
                    <fieldset className="field">
                      <legend>{L(md.reason)}</legend>
                      <div className="choice-row">
                        {CHANGE_REASONS.map((c) => (
                          <button key={c.id} type="button" data-scan className="choice" aria-pressed={changing.reasonId === c.id} onClick={() => setChanging({ ...changing, reasonId: c.id })}>
                            {c.emoji} {L(c.label)}
                          </button>
                        ))}
                      </div>
                    </fieldset>
                    <div className="choice-row">
                      <button
                        type="button"
                        data-scan
                        className="bar-btn bar-btn--primary"
                        disabled={!changing.toId}
                        onClick={async () => {
                          await changePlan(pid, item.id, changing.toId!, CHANGE_REASONS.find((c) => c.id === changing.reasonId)!);
                          logEvent({ profileId: pid, module: 'myday', event: 'plan-changed', data: { reason: changing.reasonId } });
                          setChanging(null);
                        }}
                      >
                        ✓ {L(md.showChange)}
                      </button>
                      <button type="button" data-scan className="bar-btn" onClick={() => setChanging(null)}>
                        {L(md.cancel)}
                      </button>
                    </div>
                  </div>
                )}
              </li>
            );
          })}
        </ol>

        <fieldset className="field md-editor__add">
          <legend>{L(md.addActivity)}</legend>
          <div className="choice-row">
            {routines.map((r) => (
              <button key={r.id} type="button" data-scan className="choice" onClick={() => addToPlan(pid, r.id)}>
                ➕ {r.emoji} {L(r.title)}
              </button>
            ))}
          </div>
        </fieldset>

        <button type="button" data-scan className="bar-btn" onClick={() => confirm(L(md.confirmNewDay)) && startNewDay(pid)}>
          🌅 {L(md.newDay)}
        </button>
      </section>

      <section>
        <h2>{L(md.routines)}</h2>
        <ul className="list">
          {routines.map((r) => (
            <li key={r.id} className="list__row">
              <StepVisual emoji={r.emoji} photo={r.steps[0]?.photo} size="sm" />
              <span className="list__main">
                {L(r.title)}{' '}
                <span className="muted">
                  · {r.steps.length} {L(md.steps)} · {r.source === 'template' ? L(md.readyMade) : L(md.madeHere)}
                </span>
              </span>
              {r.source === 'template' ? (
                <button
                  type="button"
                  data-scan
                  className="bar-btn"
                  onClick={async () => {
                    const copy = copyRoutine(r, pid, md.copySuffix);
                    await saveRoutine(copy);
                    navigate(`../routine/${copy.id}`, { relative: 'path' });
                  }}
                >
                  ⧉ {L(md.copyToEdit)}
                </button>
              ) : (
                <>
                  <button type="button" data-scan className="bar-btn" onClick={() => navigate(`../routine/${r.id}`, { relative: 'path' })}>
                    ✎ {L(md.edit)}
                  </button>
                  <button type="button" data-scan className="bar-btn" onClick={() => confirm(L(md.confirmDelete)) && deleteRoutine(pid, r.id)}>
                    ✕ {L(md.delete)}
                  </button>
                </>
              )}
            </li>
          ))}
        </ul>
        <button type="button" data-scan className="bar-btn bar-btn--primary" onClick={() => navigate('../routine/new', { relative: 'path' })}>
          ➕ {L(md.newRoutine)}
        </button>
      </section>
    </main>
  );
}
