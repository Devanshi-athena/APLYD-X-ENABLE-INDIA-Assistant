import { useEffect, useState } from 'react';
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
  const pct = left === null ? 100 : (left / seconds) * 100;

  return (
    <div className="md-timer">
      <div className="md-timer__track" role="progressbar" aria-valuemin={0} aria-valuemax={seconds} aria-valuenow={left ?? seconds} aria-label={`${left ?? seconds} ${L(md.sec)}`}>
        <div className="md-timer__fill" style={{ width: `${pct}%` }} />
      </div>
      <div className="choice-row md-timer__row">
        <span className="md-timer__count">
          ⏱ {left ?? seconds} {L(md.sec)}
        </span>
        {running ? (
          <button type="button" data-scan className="bar-btn" onClick={() => setLeft(null)}>
            ⏹ {L(md.stopTimer)}
          </button>
        ) : (
          <button type="button" data-scan className="bar-btn" onClick={() => setLeft(seconds)}>
            ▶ {L(md.startTimer)}
          </button>
        )}
      </div>
      {left === 0 && (
        <p className="md-timer__done" role="status">
          {L(md.timeUp)}
        </p>
      )}
    </div>
  );
}
