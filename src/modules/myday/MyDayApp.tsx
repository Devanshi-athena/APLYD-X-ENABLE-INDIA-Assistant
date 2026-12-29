import { useSettings } from '@/core/settings/SettingsContext';
import { ModulePlaceholder } from '@/shared/components/ModulePlaceholder';
import { routineTemplates } from './data/templates';

// Entry screen for MyDay. Next: now/next schedule, step player, First-Then, editor.
export default function MyDayApp() {
  const { L, t } = useSettings();
  return (
    <ModulePlaceholder title={{ en: 'MyDay', ta: 'MyDay' }} tagline={t('mydayTag')} accent="var(--myday)">
      <ul className="preview-list" aria-label="Routines">
        {routineTemplates.map((r) => (
          <li key={r.id}>
            {r.emoji} {L(r.title)} · {r.steps.length}
          </li>
        ))}
      </ul>
    </ModulePlaceholder>
  );
}
