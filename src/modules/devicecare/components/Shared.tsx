import { useState } from 'react';
import { BadgeCheck, Clock, Info, Phone, PhoneCall, Share2 } from 'lucide-react';
import { useSettings } from '@/core/settings/SettingsContext';
import { platform } from '@/core/platform';
import { logEvent } from '@/data/db';
import { Pictogram, type PictSize } from '@/shared/ui/Pictogram';
import { deviceType, EMERGENCY_PHONE, isStale } from '../content';
import { dc } from '../strings';
import type { DeviceGuide, OwnedDevice, ServiceContact } from '../types';
import { WheelchairDiagram } from './WheelchairDiagram';

const fmtDate = (iso: string | number) => new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

/** Emergency first: shown at the top of DeviceCare screens (DC-04). */
export function EmergencyStrip() {
  const { L } = useSettings();
  return (
    <a href={`tel:${EMERGENCY_PHONE}`} data-scan className="dc-emergency">
      <PhoneCall aria-hidden="true" />
      <span className="grow">
        <strong>{L(dc.emergencyShort)}</strong> {L(dc.emergencyCall)} {EMERGENCY_PHONE}
      </span>
      <span className="dc-emergency__btn">{EMERGENCY_PHONE}</span>
    </a>
  );
}

/** Own photo, the wheelchair drawing, or the device type's symbol. */
export function DevicePicture({ device, size = 'md' }: { device: OwnedDevice; size?: PictSize }) {
  if (device.photo) return <Pictogram photo={device.photo} size={size} />;
  if (device.typeId === 'manual-wheelchair') return <WheelchairDiagram size={size === 'lg' || size === 'xl' ? 'md' : 'sm'} />;
  return <Pictogram symbol={deviceType(device.typeId).symbol} size={size} />;
}

/** Version, reviewer and review date of the guide behind this screen (DC-02). */
export function GuideInfo({ guide }: { guide: DeviceGuide }) {
  const { L } = useSettings();
  const m = guide.meta;
  return (
    <details className="dc-guideinfo">
      <summary>
        <Info aria-hidden="true" /> {L(dc.guideInfo)} · v{m.version}
        {m.status === 'demo' && <span className="pill-demo">{L(dc.demoGuide)}</span>}
      </summary>
      <dl>
        <dt>{L(dc.version)}</dt>
        <dd>{m.version}</dd>
        <dt>{L(dc.reviewer)}</dt>
        <dd>
          {m.reviewer.name} ({m.reviewer.role})
        </dd>
        <dt>{L(dc.reviewBy)}</dt>
        <dd>{fmtDate(m.reviewBy)}</dd>
      </dl>
      <p className="small muted">{m.source}</p>
    </details>
  );
}

/** One service entry: services, area, phone and date last verified (DC-06). */
export function ServiceCard({ s, report }: { s: ServiceContact; report?: string }) {
  const { L, settings } = useSettings();
  const [sampleNote, setSampleNote] = useState(false);
  const stale = isStale(s);
  return (
    <article className="card dc-service">
      <div className="row row--between">
        <h3 className="card__title grow">{L(s.name)}</h3>
        {s.placeholder && <span className="badge badge--warning">{L(dc.sample)}</span>}
      </div>
      <p className="muted">{L(s.services)}</p>
      <p className="small">{L(s.area)}</p>
      <p className={`badge ${stale ? 'badge--warning' : 'badge--success'}`} style={{ width: 'fit-content' }}>
        {stale ? <Clock /> : <BadgeCheck />} {L(dc.verified)}: {fmtDate(s.lastVerified)}
        {stale && ` · ${L(dc.stale)}`}
      </p>
      <div className="row">
        <button
          type="button"
          data-scan
          className="btn btn--primary"
          onClick={() => {
            const ok = platform.call(s.phone);
            setSampleNote(!ok);
            logEvent({ profileId: settings.activeProfileId, module: 'devicecare', event: 'call-service', data: { id: s.id, placeholder: s.placeholder } });
          }}
        >
          <Phone /> {L(dc.call)} {s.placeholder ? '' : s.phone}
        </button>
        {report && (
          <button
            type="button"
            data-scan
            className="btn btn--secondary"
            onClick={() => {
              void platform.share(`${report}\n\nTo: ${L(s.name)}`);
              logEvent({ profileId: settings.activeProfileId, module: 'devicecare', event: 'share-report', data: { id: s.id } });
            }}
          >
            <Share2 /> {L(dc.shareReport)}
          </button>
        )}
      </div>
      {sampleNote && (
        <p className="banner banner--warning small" role="status">
          {L(dc.sampleCall)}
        </p>
      )}
    </article>
  );
}
