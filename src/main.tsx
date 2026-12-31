import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import { App } from './app/App';
import { platform } from './core/platform';
import { kv } from './core/storage/kv';
import { DEFAULT_SETTINGS } from './core/settings/types';
import { ensureProfile } from './data/seed';
import './shared/styles/global.css';

// Offline support: caches the whole app; updates (including withdrawn
// DeviceCare guides) are picked up automatically when online.
// Besides the check at start-up, look for a new version whenever the user comes
// back to the app (not on a timer, so it never reloads while a message is being built).
registerSW({
  immediate: true,
  onRegisteredSW(_url, registration) {
    if (!registration) return;
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible' && navigator.onLine) void registration.update();
    });
  },
});

// Ask the browser to keep our data (boards, routines) even when storage is low.
void platform.requestPersistentStorage();
void ensureProfile(kv.get('settings', DEFAULT_SETTINGS).activeProfileId);

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
