import { useEffect } from 'react';
import './devicecare.css';
import { Link } from 'react-router';
import { AlertTriangle, ArrowRight, ClipboardCheck } from 'lucide-react';
import { useSettings } from '@/core/settings/SettingsContext';
import { dc } from './strings';
import { deviceType } from './content';
import { checkStatus } from './logic';
import { ensureDevices, useCases, useDevices, useProfileRecords } from './data/repo';
import { DevicePicture } from './components/Shared';
import { StatusBadge } from './components/StatusBadge';

/** Home: today's device check status and any open problem. */
export default function DeviceCareHomeCard() {
  const { L, settings } = useSettings();
  const pid = settings.activeProfileId;
  const devices = useDevices(pid);
  const records = useProfileRecords(pid);
  const cases = useCases(pid);
  useEffect(() => {
    void ensureDevices(pid);
  }, [pid]);

  const d = devices?.[0];
  if (!d) return <div className="card" style={{ minHeight: '7rem' }} aria-busy="true" />;
  const status = checkStatus((records ?? []).filter((r) => r.deviceId === d.id));
  const open = cases?.find((c) => c.status === 'open');

  return (
    <section className="card" aria-labelledby="dc-home-title">
      <div className="row row--between">
        <h2 id="dc-home-title" className="card__eyebrow">
          DeviceCare
        </h2>
        <Link to="/devicecare" data-scan className="btn btn--ghost btn--sm">
          {L(dc.myDevices)} <ArrowRight />
        </Link>
      </div>
      <div className="card__head">
        <span className="dc-device__pic dc-device__pic--sm">
          <DevicePicture device={d} size="sm" />
        </span>
        <div className="grow stack stack--sm" style={{ gap: '0.2rem' }}>
          <p className="card__title">{d.name}</p>
          <p className="muted small">{L(deviceType(d.typeId).name)}</p>
          <StatusBadge status={status} open={!!open} />
        </div>
      </div>
      {open ? (
        <Link to={`/devicecare/device/${open.deviceId}`} data-scan className="btn btn--danger-soft">
          <AlertTriangle /> {L(dc.isItFixed)}
        </Link>
      ) : status.kind === 'due' ? (
        <Link to={`/devicecare/check/${d.id}`} data-scan className="btn btn--primary">
          <ClipboardCheck /> {L(dc.startCheck)}
        </Link>
      ) : null}
    </section>
  );
}
