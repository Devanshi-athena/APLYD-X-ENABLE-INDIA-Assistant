import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { kv } from '../storage/kv';
import { DEFAULT_SETTINGS, type Settings } from './types';
import { strings, type StringKey } from '../i18n/strings';
import type { Localized } from '../i18n/types';
import { ENABLED_LANGS } from '@/config';

interface SettingsValue {
  settings: Settings;
  update: (patch: Partial<Settings>) => void;
  /** Translate a UI string key. */
  t: (key: StringKey) => string;
  /** Pick the current language from any Localized content. */
  L: (text: Localized) => string;
}

const Ctx = createContext<SettingsValue | null>(null);

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<Settings>(() => {
    const saved = { ...DEFAULT_SETTINGS, ...kv.get('settings', DEFAULT_SETTINGS) };
    return ENABLED_LANGS.includes(saved.lang) ? saved : { ...saved, lang: ENABLED_LANGS[0] };
  });

  const update = useCallback((patch: Partial<Settings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...patch };
      kv.set('settings', next);
      return next;
    });
  }, []);

  // Apply display settings to the document so all CSS can react to them.
  useEffect(() => {
    const root = document.documentElement;
    root.lang = settings.lang;
    root.style.setProperty('--text-scale', String(settings.textScale));
    root.dataset.textsize = settings.textScale >= 2 ? 'xl' : settings.textScale >= 1.5 ? 'lg' : 'normal';
    root.dataset.contrast = settings.highContrast ? 'high' : 'normal';
    root.dataset.motion = settings.reduceMotion ? 'reduce' : 'normal';
  }, [settings]);

  const value = useMemo<SettingsValue>(
    () => ({
      settings,
      update,
      t: (key) => (strings[key] as Localized)[settings.lang] || strings[key].en,
      L: (text) => text[settings.lang] || text.en,
    }),
    [settings, update],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useSettings(): SettingsValue {
  const v = useContext(Ctx);
  if (!v) throw new Error('useSettings must be used inside SettingsProvider');
  return v;
}
