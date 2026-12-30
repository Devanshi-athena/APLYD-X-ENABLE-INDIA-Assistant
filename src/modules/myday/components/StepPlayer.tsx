import { useEffect, useRef } from 'react';
import { useSettings } from '@/core/settings/SettingsContext';
import { speak } from '@/core/audio/speech';
import { platform } from '@/core/platform';
import { useTapGuard } from '@/shared/useTapGuard';
import { md, stepOf } from '../strings';
import type { Routine } from '../types';
import { StepVisual } from './StepVisual';
import { StepTimer } from './StepTimer';

interface Props {
  routine: Routine;
  index: number;
  onDone: () => void;
  onUndo: () => void;
  onHelp: () => void;
  onPause?: () => void;
  onSkip?: () => void;
}

/** Ignore a second "Done" this soon after the first (repeated tapping edge case). */
const DONE_GUARD_MS = 800;

/**
 * One step per screen: picture, short text and replayable audio (MD-02).
 * It never moves on by itself; only "Done" advances.
 * Used by the real player and by the editor's preview.
 */
export function StepPlayer({ routine, index, onDone, onUndo, onHelp, onPause, onSkip }: Props) {
  const { L, settings } = useSettings();
  const step = routine.steps[index];
  const lastDone = useRef(0);

  const say = () => speak({ text: L(step.text), lang: settings.lang, recording: step.recording?.[settings.lang], audioFile: step.audio?.[settings.lang] });

  // Read each step aloud when it appears (if sound is on); only when the step changes.
  useEffect(() => {
    if (settings.soundOn && step) void say();
  }, [routine.id, index]);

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
      <p className="md-player__meta">
        <span>
          {routine.emoji} {L(routine.title)}
        </span>
        <span>{stepOf(settings.lang, index + 1, total)}</span>
      </p>
      <ol className="md-dots" aria-hidden="true">
        {routine.steps.map((s, i) => (
          <li key={s.id} className={i < index ? 'is-done' : i === index ? 'is-current' : ''} />
        ))}
      </ol>

      <div className="md-step" aria-live="polite">
        <StepVisual photo={step.photo} image={step.image} emoji={step.emoji ?? routine.emoji} />
        <p className="md-step__text">{L(step.text)}</p>
        <button type="button" data-scan className="bar-btn" onClick={() => void say()}>
          🔊 {L(md.hearAgain)}
        </button>
      </div>

      {settings.timersOn && step.timerSeconds ? <StepTimer key={step.id} seconds={step.timerSeconds} /> : null}

      <button type="button" data-scan className="md-done" {...doneGuard}>
        ✓ {L(md.done)}
      </button>

      <div className="md-player__actions">
        <button type="button" data-scan className="bar-btn" onClick={onUndo} disabled={index === 0}>
          ↶ {L(md.undo)}
        </button>
        {onPause && (
          <button type="button" data-scan className="bar-btn" onClick={onPause}>
            ⏸ {L(md.pause)}
          </button>
        )}
        <button type="button" data-scan className="bar-btn" onClick={onHelp}>
          🙋 {L(md.help)}
        </button>
        {onSkip && (
          <button type="button" data-scan className="bar-btn" onClick={onSkip}>
            ⏭ {L(md.skip)}
          </button>
        )}
      </div>
    </div>
  );
}
