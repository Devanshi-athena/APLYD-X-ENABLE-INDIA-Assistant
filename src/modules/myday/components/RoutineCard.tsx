import { Pictogram, type PictSize } from '@/shared/ui/Pictogram';
import { useSettings } from '@/core/settings/SettingsContext';
import { md } from '../strings';
import type { Routine } from '../types';

export function RoutinePicture({ routine, size = 'md' }: { routine: Routine; size?: PictSize }) {
  return <Pictogram symbol={routine.symbol ?? routine.steps[0]?.symbol} photo={routine.steps[0]?.photo} emoji={routine.emoji} size={size} />;
}

/** Picture, name and step count of a routine. */
export function RoutineHeading({ routine, size = 'md' }: { routine: Routine; size?: PictSize }) {
  const { L } = useSettings();
  return (
    <div className="card__head">
      <span className="pict-tile">
        <RoutinePicture routine={routine} size={size} />
      </span>
      <span className="stack stack--sm grow" style={{ gap: 0 }}>
        <span className="card__title">{L(routine.title)}</span>
        <span className="muted small">
          {routine.steps.length} {L(md.steps)}
        </span>
      </span>
    </div>
  );
}
