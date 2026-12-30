import { useEffect, useState } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router';
import { AlertTriangle, BookOpen, ChevronRight, ClipboardCheck, History, Phone, Trash2 } from 'lucide-react';
import { useSettings } from '@/core/settings/SettingsContext';
import { TopBar } from '@/shared/ui/TopBar';
import { Banner } from '@/shared/ui/Controls';
import { Pictogram } from '@/shared/ui/Pictogram';
import { PictureField } from '@/shared/components/PictureField';
import { EditLock } from '@/shared/components/EditLock';
import { dc } from './strings';
import { checkStatus, findFlag } from './logic';
import { removeDevice, resolveCase, updateDevice, useCases, useRecords } from './data/repo';
import { useDeviceContext } from './data/useDeviceContext';
import { DevicePicture, EmergencyStrip, GuideInfo } from './components/Shared';
import { StatusBadge } from './components/StatusBadge';
import { MissingGuide } from './components/MissingGuide';

/** One device: status, open problem follow-up, actions, how-to topics and details. */
export function DeviceScreen() {
  const { L, settings } = useSettings();
  const { deviceId = '' } = useParams();
  const navigate = useNavigate();
  const { device, type, guide, guideState } = useDeviceContext(deviceId);
  const records = useRecords(deviceId);
  const cases = useCases(settings.activeProfileId);
  const [editing, setEditing] = useState(false);

  if (device === null) return <Navigate to="/devicecare" replace />;
  if (!device || !type) return null;

  const status = checkStatus(records ?? []);
  const open = cases?.filter((c) => c.deviceId === device.id && c.status === 'open') ?? [];

  return (
    <>
      <TopBar title={device.name} sub={L(type.name)} back="/devicecare" />
      <main className="page page--narrow">
        <EmergencyStrip />

        <section className="card card--lg dc-hero">
          <span className="dc-hero__pic">
            <DevicePicture device={device} size="lg" />
          </span>
          <StatusBadge status={status} />
          {(device.make || device.model) && (
            <p className="muted small">
              {device.make} {device.model}
            </p>
          )}
        </section>

        {open.map((c) => (
          <section key={c.id} className="card card--danger">
            <p className="card__eyebrow" style={{ color: 'var(--danger)' }}>
              {L(dc.openProblem)} · {new Date(c.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
            </p>
            <p className="card__title">{findFlag(guide, c.flagId)?.label.en ?? c.note ?? '—'}</p>
            <p>{L(dc.isItFixed)}</p>
            <div className="row">
              <button type="button" data-scan className="btn btn--success" onClick={() => c.id && resolveCase(c.id)}>
                {L(dc.yesFixed)}
              </button>
              <Link to={`/devicecare/services?device=${device.id}`} data-scan className="btn btn--secondary">
                <Phone /> {L(dc.contactService)}
              </Link>
            </div>
          </section>
        ))}

        <div className="dc-device__actions">
          {guide && (
            <Link to={`/devicecare/check/${device.id}`} data-scan className="btn btn--primary btn--lg">
              <ClipboardCheck /> {L(dc.dailyCheck)}
            </Link>
          )}
          <Link to={`/devicecare/help/${device.id}`} data-scan className="btn btn--danger-soft btn--lg">
            <AlertTriangle /> {L(dc.somethingWrong)}
          </Link>
        </div>

        {guide ? (
          <section className="section">
            <h2 className="section__title">{L(dc.howToUse)}</h2>
            <ul className="list">
              {guide.usage.map((u) => (
                <li key={u.id}>
                  <Link to={`/devicecare/guide/${device.id}/${u.id}`} data-scan className="list__item">
                    <Pictogram symbol={u.symbol} size="sm" />
                    <span className="list__body">
                      <span className="list__title">{L(u.title)}</span>
                      <span className="list__sub">
                        {u.steps.length} {L(dc.step).toLowerCase()}s
                      </span>
                    </span>
                    <BookOpen className="list__chev" aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ) : (
          <MissingGuide typeId={device.typeId} state={guideState ?? 'none'} make={device.make} />
        )}

        <ul className="list">
          <li>
            <Link to={`/devicecare/services?device=${device.id}`} data-scan className="list__item">
              <span className="list__icon" aria-hidden="true">
                <Phone />
              </span>
              <span className="list__body list__title">{L(dc.services)}</span>
              <ChevronRight className="list__chev" aria-hidden="true" />
            </Link>
          </li>
          <li>
            <Link to={`/devicecare/history?device=${device.id}`} data-scan className="list__item">
              <span className="list__icon" aria-hidden="true">
                <History />
              </span>
              <span className="list__body list__title">{L(dc.history)}</span>
              <ChevronRight className="list__chev" aria-hidden="true" />
            </Link>
          </li>
        </ul>

        <section className="section">
          <div className="section__head">
            <h2 className="section__title">{L(dc.details)}</h2>
            {!editing && (
              <button type="button" data-scan className="btn btn--ghost btn--sm" onClick={() => setEditing(true)}>
                {L({ en: 'Edit' })}
              </button>
            )}
          </div>
          {editing && (
            <EditLock>
              <DetailsForm deviceId={device.id} onDone={() => setEditing(false)} onRemoved={() => navigate('/devicecare')} />
            </EditLock>
          )}
        </section>

        {guide && <GuideInfo guide={guide} />}
      </main>
    </>
  );
}

function DetailsForm({ deviceId, onDone, onRemoved }: { deviceId: string; onDone: () => void; onRemoved: () => void }) {
  const { L } = useSettings();
  const { device } = useDeviceContext(deviceId);
  const [form, setForm] = useState({ name: '', make: '', model: '', photo: undefined as Blob | undefined });
  useEffect(() => {
    if (device) setForm({ name: device.name, make: device.make ?? '', model: device.model ?? '', photo: device.photo });
  }, [device?.id]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!device) return null;

  return (
    <form
      className="card stack"
      onSubmit={async (e) => {
        e.preventDefault();
        await updateDevice(deviceId, { name: form.name.trim() || device.name, make: form.make.trim() || undefined, model: form.model.trim() || undefined, photo: form.photo });
        onDone();
      }}
    >
      <label className="field">
        <span className="field__label">{L(dc.name)}</span>
        <input className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
      </label>
      <div className="grid-2">
        <label className="field">
          <span className="field__label">{L(dc.make)}</span>
          <input className="input" value={form.make} onChange={(e) => setForm({ ...form, make: e.target.value })} />
        </label>
        <label className="field">
          <span className="field__label">{L(dc.model)}</span>
          <input className="input" value={form.model} onChange={(e) => setForm({ ...form, model: e.target.value })} />
        </label>
      </div>
      <div className="field">
        <span className="field__label">{L(dc.photo)}</span>
        <PictureField photo={form.photo} symbol={undefined} onChange={(v) => setForm({ ...form, photo: v.photo })} />
      </div>
      <Banner tone="info">{L({ en: 'Your photo helps you and the service centre. Guides stay generic and never change by model.' })}</Banner>
      <div className="row">
        <button type="submit" data-scan className="btn btn--primary">
          {L(dc.saveDetails)}
        </button>
        <button
          type="button"
          data-scan
          className="btn btn--danger-soft"
          onClick={async () => {
            if (!confirm(L(dc.confirmRemove))) return;
            await removeDevice(deviceId);
            onRemoved();
          }}
        >
          <Trash2 /> {L(dc.removeDevice)}
        </button>
      </div>
    </form>
  );
}
