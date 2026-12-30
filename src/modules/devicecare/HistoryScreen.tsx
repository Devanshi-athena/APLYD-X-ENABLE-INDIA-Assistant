import { useState } from 'react';
import { useSearchParams } from 'react-router';
import { AlertTriangle, CheckCircle2, ClipboardCheck, Share2, Trash2 } from 'lucide-react';
import { useSettings } from '@/core/settings/SettingsContext';
import { platform } from '@/core/platform';
import { TopBar } from '@/shared/ui/TopBar';
import { Empty } from '@/shared/ui/Controls';
import { dc } from './strings';
import { deviceType, guideFor } from './content';
import { caseLine, findFlag, needsHelp, recordLine } from './logic';
import { deleteCase, deleteRecord, useCases, useDevices, useProfileRecords } from './data/repo';

type Entry = { key: string; at: number; deviceId: string } & ({ kind: 'check'; id: number; problems: number } | { kind: 'case'; id: number; title: string; open: boolean });

/** Care history: on this phone only; the user chooses what to share and can delete (DC-10). */
export function HistoryScreen() {
  const { L, settings } = useSettings();
  const pid = settings.activeProfileId;
  const [params] = useSearchParams();
  const only = params.get('device');
  const devices = useDevices(pid) ?? [];
  const records = useProfileRecords(pid) ?? [];
  const cases = useCases(pid) ?? [];
  const [selected, setSelected] = useState<Set<string>>(new Set());

  const guideOf = (deviceId: string) => guideFor(devices.find((d) => d.id === deviceId)?.typeId ?? '').guide;
  const entries: Entry[] = [
    ...records.map((r) => ({ key: `r${r.id}`, kind: 'check' as const, id: r.id!, at: r.at, deviceId: r.deviceId, problems: Object.values(r.answers).filter(needsHelp).length })),
    ...cases.map((c) => ({
      key: `c${c.id}`,
      kind: 'case' as const,
      id: c.id!,
      at: c.createdAt,
      deviceId: c.deviceId,
      title: findFlag(guideOf(c.deviceId), c.flagId)?.label.en ?? c.note ?? L(dc.problem),
      open: c.status === 'open',
    })),
  ]
    .filter((e) => !only || e.deviceId === only)
    .sort((a, b) => b.at - a.at);

  const deviceName = (id: string) => {
    const d = devices.find((x) => x.id === id);
    return d ? `${d.name} (${L(deviceType(d.typeId).name)})` : '';
  };

  const share = () => {
    const chosen = entries.filter((e) => selected.has(e.key));
    const lines = chosen.map((e) => {
      const g = guideOf(e.deviceId);
      const line = e.kind === 'check' ? recordLine(records.find((r) => r.id === e.id)!, g) : caseLine(cases.find((c) => c.id === e.id)!, g);
      return `${line} · ${deviceName(e.deviceId)}`;
    });
    void platform.share(['Assistive device care history', ...lines].join('\n'));
  };

  const toggle = (key: string) => {
    const next = new Set(selected);
    if (next.has(key)) next.delete(key);
    else next.add(key);
    setSelected(next);
  };

  return (
    <>
      <TopBar title={L(dc.history)} back={only ? `/devicecare/device/${only}` : '/devicecare'} />
      <main className="page page--narrow">
        <p className="muted">{L(dc.historyHint)}</p>
        {entries.length === 0 ? (
          <div className="card">
            <Empty icon={<ClipboardCheck aria-hidden="true" />}>{L(dc.noHistory)}</Empty>
          </div>
        ) : (
          <>
            <div className="row row--between">
              <button type="button" data-scan className="btn btn--ghost btn--sm" onClick={() => setSelected(selected.size === entries.length ? new Set() : new Set(entries.map((e) => e.key)))}>
                {L(dc.selectAll)}
              </button>
              <button type="button" data-scan className="btn btn--primary btn--sm" disabled={!selected.size} onClick={share}>
                <Share2 /> {L(dc.shareSelected)} {selected.size ? `(${selected.size})` : ''}
              </button>
            </div>
            <ul className="list">
              {entries.map((e) => (
                <li key={e.key} className="list__item">
                  <input type="checkbox" className="dc-check" checked={selected.has(e.key)} onChange={() => toggle(e.key)} aria-label={L(dc.share)} data-scan />
                  <span className={`list__icon ${(e.kind === 'check' && e.problems) || (e.kind === 'case' && e.open) ? 'list__icon--danger' : ''}`} aria-hidden="true">
                    {e.kind === 'check' ? e.problems ? <AlertTriangle /> : <CheckCircle2 /> : <AlertTriangle />}
                  </span>
                  <span className="list__body">
                    <span className="list__title">{e.kind === 'check' ? `${L(dc.checkLabel)}: ${e.problems ? L(dc.needsAttention) : L(dc.allOk)}` : `${L(dc.problem)}: ${e.title}`}</span>
                    <span className="list__sub">
                      {new Date(e.at).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })}
                      {e.kind === 'case' && ` · ${e.open ? L(dc.open) : L(dc.fixed)}`}
                      {!only && devices.length > 1 && ` · ${deviceName(e.deviceId)}`}
                    </span>
                  </span>
                  <button
                    type="button"
                    data-scan
                    className="icon-btn"
                    aria-label={L(dc.deleteItem)}
                    onClick={() => confirm(L(dc.confirmDelete)) && (e.kind === 'check' ? deleteRecord(e.id) : deleteCase(e.id))}
                  >
                    <Trash2 />
                  </button>
                </li>
              ))}
            </ul>
          </>
        )}
      </main>
    </>
  );
}
