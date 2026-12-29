import { useRef, type MouseEvent } from 'react';
import { useSettings } from '@/core/settings/SettingsContext';

/**
 * Touch-accuracy options from the MyVoice access flow (slide 13, flow C):
 *  - hold to select: a touch only counts after it is held for `holdMs`
 *  - repeat guard: a second activation within `repeatGuardMs` is ignored
 * Keyboard and switch activations (click with detail 0) are never delayed.
 */
export function useTapGuard(onActivate: () => void) {
  const { settings } = useSettings();
  const last = useRef(0);
  const timer = useRef<number | undefined>(undefined);

  const fire = () => {
    const now = Date.now();
    if (now - last.current < settings.repeatGuardMs) return;
    last.current = now;
    onActivate();
  };
  const cancel = () => window.clearTimeout(timer.current);

  if (settings.holdMs <= 0) return { onClick: fire };

  return {
    onClick: (e: MouseEvent) => {
      if (e.detail === 0) fire(); // keyboard / switch
    },
    onPointerDown: () => {
      cancel();
      timer.current = window.setTimeout(fire, settings.holdMs);
    },
    onPointerUp: cancel,
    onPointerLeave: cancel,
    onPointerCancel: cancel,
    onContextMenu: (e: MouseEvent) => e.preventDefault(), // long-press menu on Android
  };
}
