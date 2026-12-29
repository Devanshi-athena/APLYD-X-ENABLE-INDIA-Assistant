import { useEffect, useRef, type ReactNode } from 'react';
import { useSettings } from '@/core/settings/SettingsContext';

/**
 * Switch access (MV-06, MyDay switch access).
 * Any element with the `data-scan` attribute can be reached.
 *  - one-switch: highlight moves automatically; Space/Enter selects.
 *  - two-switch: Space moves; Enter selects.
 * Bluetooth/USB switch interfaces send key presses, so a keyboard
 * works for demos. Android's own Switch Access also works without this.
 */
const SELECTOR = '[data-scan]:not([disabled])';
const ACTIVE = 'scan-active';

function targets(): HTMLElement[] {
  return Array.from(document.querySelectorAll<HTMLElement>(SELECTOR)).filter(
    (el) => el.offsetParent !== null, // visible only
  );
}

export function ScanProvider({ children }: { children: ReactNode }) {
  const { settings } = useSettings();
  const index = useRef(-1);

  useEffect(() => {
    if (settings.scanMode === 'off') return;

    const highlight = (i: number) => {
      const list = targets();
      document.querySelectorAll(`.${ACTIVE}`).forEach((el) => el.classList.remove(ACTIVE));
      if (!list.length) return;
      index.current = ((i % list.length) + list.length) % list.length;
      const el = list[index.current];
      el.classList.add(ACTIVE);
      el.focus({ preventScroll: false });
      el.scrollIntoView({ block: 'nearest' });
    };
    const next = () => highlight(index.current + 1);
    const select = () => {
      const el = targets()[index.current];
      if (!el) return;
      el.click();
      index.current = -1; // restart from the top of the new screen
      setTimeout(() => settings.scanMode === 'two-switch' && highlight(0), 50);
    };

    const onKey = (e: KeyboardEvent) => {
      if (e.key !== ' ' && e.key !== 'Enter') return;
      e.preventDefault(); // stop the browser also "clicking" the focused button
      if (e.repeat) return; // ignore held switches (repeat-press guard)
      if (settings.scanMode === 'two-switch' && e.key === ' ') next();
      else select();
    };

    window.addEventListener('keydown', onKey, true);
    const timer = settings.scanMode === 'one-switch' ? window.setInterval(next, settings.scanSpeedMs) : undefined;
    if (settings.scanMode === 'two-switch') highlight(0);

    return () => {
      window.removeEventListener('keydown', onKey, true);
      window.clearInterval(timer);
      document.querySelectorAll(`.${ACTIVE}`).forEach((el) => el.classList.remove(ACTIVE));
    };
  }, [settings.scanMode, settings.scanSpeedMs]);

  return <>{children}</>;
}
