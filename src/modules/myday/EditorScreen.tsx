import { useState } from 'react';
import { useNavigate } from 'react-router';
import { ArrowDown, ArrowUp, Copy, Pencil, Plus, Repeat, Sunrise, Trash2, X } from 'lucide-react';
import { useSettings } from '@/core/settings/SettingsContext';
import { TopBar } from '@/shared/ui/TopBar';
import { Sheet } from '@/shared/ui/Sheet';
import { Pictogram } from '@/shared/ui/Pictogram';
import { EditLock } from '@/shared/components/EditLock';
import { logEvent } from '@/data/db';
import { md } from './strings';
import { activeItems } from './logic';
import { addToPlan, changePlan, copyRoutine, deleteRoutine, movePlanItem, removeFromPlan, saveRoutine, startNewDay, useRoutines, useSchedule } from './data/repo';
import { CHANGE_REASONS } from './data/presets';
import { RoutinePicture } from './components/RoutineCard';

/** Helper screen: today's plan and the routine library (behind the edit lock). */
export function EditorScreen() {
  const { L } = useSettings();
  return (
    <>
      <TopBar title={L(md.editorTitle)} sub="MyDay" back="/myday" />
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
  const [adding, setAdding] = useState(false);

  if (!schedule || !routines) return null;
  const byId = new Map(routines.map((r) => [r.id, r]));
  const plan = activeItems(schedule).filter((i) => byId.has(i.routineId));
  const changingItem = changing && plan.find((i) => i.id === changing.itemId);

  return (
    <main className="page page--narrow">
      <section className="section">
        <div className="section__head">
          <h2 className="section__title">{L(md.todaysPlan)}</h2>
          <button type="button" data-scan className="btn btn--ghost btn--sm" onClick={() => confirm(L(md.confirmNewDay)) && startNewDay(pid)}>
            <Sunrise /> {L(md.newDay)}
          </button>
        </div>
        <ol className="list">
          {plan.map((item, n) => {
            const r = byId.get(item.routineId)!;
            return (
              <li key={item.id} className="list__item">
                <RoutinePicture routine={r} size="sm" />
                <span className="list__body">
                  <span className="list__title">{L(r.title)}</span>
                  {item.status !== 'todo' && <span className="list__sub">{item.status === 'done' ? L(md.doneMark) : L(md.notDone)}</span>}
                </span>
                <span className="list__actions">
                  <button type="button" data-scan className="icon-btn" aria-label={`${L(md.moveUp)}: ${L(r.title)}`} disabled={n === 0} onClick={() => movePlanItem(pid, item.id, -1)}>
                    <ArrowUp />
                  </button>
                  <button type="button" data-scan className="icon-btn" aria-label={`${L(md.moveDown)}: ${L(r.title)}`} disabled={n === plan.length - 1} onClick={() => movePlanItem(pid, item.id, 1)}>
                    <ArrowDown />
                  </button>
                  {item.status === 'todo' && (
                    <button type="button" data-scan className="icon-btn" aria-label={`${L(md.changePlan)}: ${L(r.title)}`} onClick={() => setChanging({ itemId: item.id, reasonId: CHANGE_REASONS[0].id })}>
                      <Repeat />
                    </button>
                  )}
                  <button type="button" data-scan className="icon-btn" aria-label={`${L(md.remove)}: ${L(r.title)}`} onClick={() => removeFromPlan(item.id)}>
                    <X />
                  </button>
                </span>
              </li>
            );
          })}
        </ol>
        <button type="button" data-scan className="btn btn--secondary" onClick={() => setAdding(true)}>
          <Plus /> {L(md.addActivity)}
        </button>
      </section>

      <section className="section">
        <div className="section__head">
          <h2 className="section__title">{L(md.routines)}</h2>
          <button type="button" data-scan className="btn btn--primary btn--sm" onClick={() => navigate('../routine/new', { relative: 'path' })}>
            <Plus /> {L(md.newRoutine)}
          </button>
        </div>
        <ul className="list">
          {routines.map((r) => (
            <li key={r.id} className="list__item">
              <RoutinePicture routine={r} size="sm" />
              <span className="list__body">
                <span className="list__title">{L(r.title)}</span>
                <span className="list__sub">
                  {r.steps.length} {L(md.steps)} · {r.source === 'template' ? L(md.readyMade) : L(md.madeHere)}
                </span>
              </span>
              <span className="list__actions">
                {r.source === 'template' ? (
                  <button
                    type="button"
                    data-scan
                    className="btn btn--ghost btn--sm"
                    onClick={async () => {
                      const copy = copyRoutine(r, pid, md.copySuffix);
                      await saveRoutine(copy);
                      navigate(`../routine/${copy.id}`, { relative: 'path' });
                    }}
                  >
                    <Copy /> {L(md.copyToEdit)}
                  </button>
                ) : (
                  <>
                    <button type="button" data-scan className="icon-btn" aria-label={`${L(md.edit)}: ${L(r.title)}`} onClick={() => navigate(`../routine/${r.id}`, { relative: 'path' })}>
                      <Pencil />
                    </button>
                    <button type="button" data-scan className="icon-btn" aria-label={`${L(md.delete)}: ${L(r.title)}`} onClick={() => confirm(L(md.confirmDelete)) && deleteRoutine(pid, r.id)}>
                      <Trash2 />
                    </button>
                  </>
                )}
              </span>
            </li>
          ))}
        </ul>
      </section>

      {adding && (
        <Sheet title={L(md.addActivity)} onClose={() => setAdding(false)}>
          <div className="chips">
            {routines.map((r) => (
              <button
                key={r.id}
                type="button"
                data-scan
                className="chip-btn"
                onClick={async () => {
                  await addToPlan(pid, r.id);
                  setAdding(false);
                }}
              >
                <RoutinePicture routine={r} size="sm" /> {L(r.title)}
              </button>
            ))}
          </div>
        </Sheet>
      )}

      {changing && changingItem && (
        <Sheet title={L(md.changeTitleHelper)} onClose={() => setChanging(null)}>
          <p className="row">
            <RoutinePicture routine={byId.get(changingItem.routineId)!} size="sm" />
            <s>{L(byId.get(changingItem.routineId)!.title)}</s>
          </p>
          <fieldset className="field">
            <legend className="field__label">{L(md.replaceWith)}</legend>
            <div className="chips">
              {routines
                .filter((x) => x.id !== changingItem.routineId)
                .map((x) => (
                  <button key={x.id} type="button" data-scan className="chip-btn" aria-pressed={changing.toId === x.id} onClick={() => setChanging({ ...changing, toId: x.id })}>
                    <RoutinePicture routine={x} size="sm" /> {L(x.title)}
                  </button>
                ))}
            </div>
          </fieldset>
          <fieldset className="field">
            <legend className="field__label">{L(md.reason)}</legend>
            <div className="chips">
              {CHANGE_REASONS.map((c) => (
                <button key={c.id} type="button" data-scan className="chip-btn" aria-pressed={changing.reasonId === c.id} onClick={() => setChanging({ ...changing, reasonId: c.id })}>
                  <Pictogram symbol={c.symbol} size="sm" /> {L(c.label)}
                </button>
              ))}
            </div>
          </fieldset>
          <button
            type="button"
            data-scan
            className="btn btn--primary btn--lg"
            disabled={!changing.toId}
            onClick={async () => {
              await changePlan(pid, changing.itemId, changing.toId!, CHANGE_REASONS.find((c) => c.id === changing.reasonId)!);
              logEvent({ profileId: pid, module: 'myday', event: 'plan-changed', data: { reason: changing.reasonId } });
              setChanging(null);
            }}
          >
            {L(md.showChange)}
          </button>
        </Sheet>
      )}
    </main>
  );
}
