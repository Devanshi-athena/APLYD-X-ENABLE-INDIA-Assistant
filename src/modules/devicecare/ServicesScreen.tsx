import { useSearchParams } from 'react-router';
import { useSettings } from '@/core/settings/SettingsContext';
import { TopBar } from '@/shared/ui/TopBar';
import { Empty } from '@/shared/ui/Controls';
import { dc } from './strings';
import { guides, servicesFor } from './content';
import { faultSummary } from './logic';
import { useDevices, useRecords } from './data/repo';
import { useDeviceContext } from './data/useDeviceContext';
import { EmergencyStrip, ServiceCard } from './components/Shared';

/** Dated service directory, available offline (DC-05, DC-06). */
export function ServicesScreen() {
  const { L, settings } = useSettings();
  const [params] = useSearchParams();
  const devices = useDevices(settings.activeProfileId);
  const deviceId = params.get('device') ?? devices?.[0]?.id ?? '';
  const { device, type, guide } = useDeviceContext(deviceId);
  const records = useRecords(deviceId);
  const list = device ? servicesFor(device.typeId) : guides.flatMap((g) => g.services);
  const report = device && type ? faultSummary({ device, typeName: L(type.name), lastCheck: records?.[0], guide }) : undefined;

  return (
    <>
      <TopBar title={L(dc.services)} sub={device?.name} back={device ? `/devicecare/device/${device.id}` : '/devicecare'} />
      <main className="page page--narrow">
        <EmergencyStrip />
        <p className="muted">{L(dc.servicesHint)}</p>
        {list.length ? list.map((s) => <ServiceCard key={s.id} s={s} report={report} />) : <Empty>{L(dc.noServices)}</Empty>}
      </main>
    </>
  );
}
