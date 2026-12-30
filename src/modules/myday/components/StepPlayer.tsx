import { useEffect, useRef } from 'react';
import { Check, Hand, SkipForward, Undo2, Volume2 } from 'lucide-react';
import { useSettings } from '@/core/settings/SettingsContext';
import { speak } from '@/core/audio/speech';
import { platform } from '@/core/platform';
import { useTapGuard } from '@/shared/useTapGuard';
import { Pictogram } from '@/shared/ui/Pictogram';
import { md, stepOf } from '../strings';
import type { Routine } from '../types';
import { StepTimer } from './StepTimer';

interface Props {
  routine: Routine;
  index: number;
  onDone: () => void;
  onUndo: () => void;
  onHelp: () => void;
  onSkip?: () => void;
}

/** Ignore a second "Done" this soon after the first (repeated tapping edge case). */
const DONE_GUARD_MS = 800;

/**
 * One step per screen: picture, short text and replayable audio (MD-02).
 * It never moves on by itself; only "Done" advances.
 * Used by the real player and by the editor's preview.
 */
export function StepPlayer({ routine, index, onDone, onUndo, onHelp, onSkip }: Props) {
  const { L, settings } = useSettings();
  const step = routine.steps[index];
  const lastDone = useRef(0);

  const say = () => speak({ text: L(step.text), lang: settings.lang, recording: step.recording?.[settings.lang], audioFile: step.audio?.[settings.lang] });

  // Read each step aloud when it appears (if sound is on); only when the step changes.
  useEffect(() => {
    if (settings.soundOn && step) void say();
  }, [routine.id, index]); // eslint-disable-line react-hooks/exhaustive-deps

  const done = () => {
    const now = Date.now();
    if (now - lastDone.current < DONE_GUARD_MS) return;
    lastDone.current = now;
    if (settings.vibrationOn) platform.vibrate(30);
    onDone();
  };
  const doneGuard = useTapGuard(done);

  if (!step) return null;
  const total = routine.steps.length;

  return (
    <div className="md-player">
      <div className="md-player__progress">
        <span className="md-player__count">{stepOf(settings.lang, index + 1, total)}</span>
        <ol className="segments" aria-hidden="true">
          {routine.steps.map((s, i) => (
            <li key={s.id} className={i < index ? 'is-done' : i === index ? 'is-current' : ''} />
          ))}
        </ol>
      </div>

      <div className="md-step" aria-live="polite">
        <div className="md-step__picture">
          <Pictogram symbol={step.symbol} photo={step.photo} emoji={step.emoji ?? routine.emoji} size="xl" />
        </div>
        <p className="md-step__text">{L(step.text)}</p>
        <button type="button" data-scan className="btn btn--soft" onClick={() => void say()}>
          <Volume2 /> {L(md.hearAgain)}
        </button>
      </div>

      {settings.timersOn && step.timerSeconds ? <StepTimer key={step.id} seconds={step.timerSeconds} /> : null}

      <div className="md-player__bottom">
        <button type="button" data-scan className="btn btn--primary btn--xl btn--block md-done" {...doneGuard}>
          <Check strokeWidth={3} /> {L(md.done)}
        </button>
        <div className={`md-player__actions ${onSkip ? '' : 'md-player__actions--two'}`}>
          <button type="button" data-scan className="action" onClick={onUndo} disabled={index === 0}>
            <Undo2 /> {L(md.undo)}
          </button>
          <button type="button" data-scan className="action" onClick={onHelp}>
            <Hand /> {L(md.help)}
          </button>
          {onSkip && (
            <button type="button" data-scan className="action" onClick={onSkip}>
              <SkipForward /> {L(md.skip)}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
