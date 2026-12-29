import { useSettings } from '@/core/settings/SettingsContext';
import { ModulePlaceholder } from '@/shared/components/ModulePlaceholder';
import { guides } from './content';

// Entry screen for DeviceCare. Next: device picker, usage, care checklist, get help.
export default function DeviceCareApp() {
  const { L, t } = useSettings();
  return (
    <ModulePlaceholder title={{ en: 'DeviceCare', ta: 'DeviceCare' }} tagline={t('devicecareTag')} accent="var(--devicecare)">
      <ul className="preview-list" aria-label="Devices">
        {guides.map((g) => (
          <li key={g.meta.id}>
            {g.device.emoji} {L(g.device.name)} · v{g.meta.version}
          </li>
        ))}
      </ul>
    </ModulePlaceholder>
  );
}
