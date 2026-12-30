import { useEffect } from 'react';
import { Link } from 'react-router';
import { AlertTriangle, ChevronRight, ClipboardCheck, History, Phone, Plus } from 'lucide-react';
import { useSettings } from '@/core/settings/SettingsContext';
import { TopBar } from '@/shared/ui/TopBar';
import { dc } from './strings';
import { deviceType } from './content';
import { checkStatus } from './logic';
import { ensureDevices, useCases, useDevices, useProfileRecords } from './data/repo';
import { DevicePicture, EmergencyStrip } from './components/Shared';
import { StatusBadge } from './components/StatusBadge';

/** DeviceCare start: emergency first, then each device with its status and the two main actions. */
export function DevicesScreen() {
  const { L, settings } = useSettings();
  const pid = settings.activeProfileId;
  const devices = useDevices(pid);
  const records = useProfileRecords(pid);
  const cases = useCases(pid);

  useEffect(() => {
    void ensureDevices(pid);
  }, [pid]);

  return (
    <>
      <TopBar title={L(dc.title)} />
      <main className="page">
        <EmergencyStrip />

        <section className="section" aria-labelledby="dev-title">
          <div className="section__head">
            <h2 id="dev-title" className="section__title">
              {L(dc.myDevices)}
            </h2>
            <Link to="add" data-scan className="btn btn--ghost btn--sm">
              <Plus /> {L(dc.addDevice)}
            </Link>
          </div>
          {devices?.map((d) => {
            const status = checkStatus((records ?? []).filter((r) => r.deviceId === d.id));
            const open = cases?.find((c) => c.deviceId === d.id && c.status === 'open');
            return (
              <article key={d.id} className="card card--lg dc-device">
                <Link to={`device/${d.id}`} data-scan className="dc-device__head">
                  <span className="dc-device__pic">
                    <DevicePicture device={d} size="md" />
                  </span>
                  <span className="grow">
                    <span className="card__title">{d.name}</span>
                    <span className="muted small dc-block">{L(deviceType(d.typeId).name)}</span>
                    <StatusBadge status={status} open={!!open} />
                  </span>
                  <ChevronRight className="list__chev" aria-hidden="true" />
                </Link>
                <div className="dc-device__actions">
                  <Link to={`check/${d.id}`} data-scan className="btn btn--primary btn--lg">
                    <ClipboardCheck /> {L(dc.dailyCheck)}
                  </Link>
                  <Link to={`help/${d.id}`} data-scan className="btn btn--danger-soft btn--lg">
                    <AlertTriangle /> {L(dc.somethingWrong)}
                  </Link>
                </div>
              </article>
            );
          })}
        </section>

        <ul className="list">
          <li>
            <Link to="services" data-scan className="list__item">
              <span className="list__icon" aria-hidden="true">
                <Phone />
              </span>
              <span className="list__body">
                <span className="list__title">{L(dc.services)}</span>
              </span>
              <ChevronRight className="list__chev" aria-hidden="true" />
            </Link>
          </li>
          <li>
            <Link to="history" data-scan className="list__item">
              <span className="list__icon" aria-hidden="true">
                <History />
              </span>
              <span className="list__body">
                <span className="list__title">{L(dc.history)}</span>
              </span>
              <ChevronRight className="list__chev" aria-hidden="true" />
            </Link>
          </li>
        </ul>
      </main>
    </>
  );
}
