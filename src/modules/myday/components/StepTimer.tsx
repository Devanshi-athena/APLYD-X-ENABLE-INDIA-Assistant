import { useEffect, useState } from 'react';
import { Play, Square, Timer } from 'lucide-react';
import { useSettings } from '@/core/settings/SettingsContext';
import { platform } from '@/core/platform';
import { md } from '../strings';

/**
 * Optional visual timer (MD-08). The user starts it; when it ends it only
 * shows a calm message. It never fails, skips or advances the step.
 */
export function StepTimer({ seconds }: { seconds: number }) {
  const { L, settings } = useSettings();
  const [left, setLeft] = useState<number | null>(null);

  useEffect(() => {
    if (left === null || left <= 0) return;
    const t = window.setTimeout(() => setLeft(left - 1), 1000);
    return () => window.clearTimeout(t);
  }, [left]);

  useEffect(() => {
    if (left === 0 && settings.vibrationOn) platform.vibrate(150);
  }, [left, settings.vibrationOn]);

  const running = left !== null && left > 0;
  const value = left ?? seconds;
  const pct = left === null ? 1 : left / seconds;
  const R = 20;
  const C = 2 * Math.PI * R;

  return (
    <div className="md-timer">
      <svg className="md-timer__ring" viewBox="0 0 48 48" role="progressbar" aria-valuemin={0} aria-valuemax={seconds} aria-valuenow={value} aria-label={`${value} ${L(md.sec)}`}>
        <circle cx="24" cy="24" r={R} className="md-timer__track" />
        <circle cx="24" cy="24" r={R} className="md-timer__fill" strokeDasharray={C} strokeDashoffset={C * (1 - pct)} />
      </svg>
      <div className="md-timer__body">
        <span className="md-timer__count">
          {value} {L(md.sec)}
        </span>
        {left === 0 ? (
          <span className="small" role="status">
            {L(md.timeUp)}
          </span>
        ) : (
          <span className="small muted">
            <Timer aria-hidden="true" className="md-inline-icon" /> {L(md.timer)}
          </span>
        )}
      </div>
      {running ? (
        <button type="button" data-scan className="btn btn--secondary btn--sm" onClick={() => setLeft(null)}>
          <Square /> {L(md.stopTimer)}
        </button>
      ) : (
        <button type="button" data-scan className="btn btn--soft btn--sm" onClick={() => setLeft(seconds)}>
          <Play /> {L(md.startTimer)}
        </button>
      )}
    </div>
  );
}
