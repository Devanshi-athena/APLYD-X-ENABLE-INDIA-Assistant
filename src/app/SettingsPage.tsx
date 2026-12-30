import { useEffect, useRef, useState, type ReactNode } from 'react';
import { useNavigate } from 'react-router';
import { Download, FileSpreadsheet, RotateCcw, Upload, Volume2 } from 'lucide-react';
import { useSettings } from '@/core/settings/SettingsContext';
import type { Settings } from '@/core/settings/types';
import { hasDeviceVoice, speak } from '@/core/audio/speech';
import { SYMBOL_CREDIT } from '@/core/symbols';
import { isMultilingual } from '@/config';
import { TopBar } from '@/shared/ui/TopBar';
import { Segmented, Toggle } from '@/shared/ui/Controls';
import { PinSettings } from '@/shared/components/PinSettings';
import { renameProfile, useProfile } from '@/data/profile';
import { exportBackup, exportTestLog, importBackup, resetAll } from '@/data/backup';

function Group({ title, hint, children }: { title: string; hint?: string; children: ReactNode }) {
  return (
    <section className="section" aria-label={title}>
      <div>
        <h2 className="section__title">{title}</h2>
        {hint && <p className="field__hint">{hint}</p>}
      </div>
      <div className="card stack">{children}</div>
    </section>
  );
}

const secs = (ms: number) => `${ms / 1000} s`;

export function SettingsPage() {
  const { settings, update, t } = useSettings();
  const navigate = useNavigate();
  const fileInput = useRef<HTMLInputElement>(null);
  const profile = useProfile(settings.activeProfileId);
  const [name, setName] = useState('');
  const [voice, setVoice] = useState<boolean | null>(null);

  useEffect(() => {
    // Voices load late on some phones: check now and again shortly after.
    setVoice(hasDeviceVoice(settings.lang));
    const id = window.setTimeout(() => setVoice(hasDeviceVoice(settings.lang)), 1000);
    return () => window.clearTimeout(id);
  }, [settings.lang]);
  useEffect(() => {
    if (profile) setName(profile.name === 'Demo user' ? '' : profile.name);
  }, [profile?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <>
      <TopBar title={t('settings')} />
      <main className="page page--narrow">
        <Group title={t('profile')}>
          <label className="field">
            <span className="field__label">{t('profileName')}</span>
            <input
              className="input"
              value={name}
              placeholder={t('namePlaceholder')}
              onChange={(e) => setName(e.target.value)}
              onBlur={() => void renameProfile(settings.activeProfileId, name)}
              autoComplete="off"
            />
          </label>
        </Group>

        <Group title={t('display')}>
          {isMultilingual && (
            <Segmented
              label={t('language')}
              value={settings.lang}
              options={[
                { value: 'en', label: 'English' },
                { value: 'ta', label: 'தமிழ்' },
              ]}
              onChange={(lang) => update({ lang })}
            />
          )}
          <Segmented
            label={t('textSize')}
            value={settings.textScale}
            options={([1, 1.25, 1.5, 2] as const).map((v) => ({ value: v, label: `${v * 100}%` }))}
            onChange={(textScale) => update({ textScale: textScale as Settings['textScale'] })}
          />
          <p className="size-preview">{t('textPreview')}</p>
          <Toggle label={t('highContrast')} hint={t('highContrastHint')} checked={settings.highContrast} onChange={(highContrast) => update({ highContrast })} />
          <Toggle label={t('reduceMotion')} hint={t('reduceMotionHint')} checked={settings.reduceMotion} onChange={(reduceMotion) => update({ reduceMotion })} />
        </Group>

        <Group title={t('soundAndTouch')}>
          <Toggle label={t('sound')} hint={t('soundHint')} checked={settings.soundOn} onChange={(soundOn) => update({ soundOn })} />
          <div className="row row--between">
            <span className="stack stack--sm" style={{ gap: 0 }}>
              <span className="field__label">{t('voiceCheck')}</span>
              <span className="field__hint">{voice === null ? '…' : voice ? t('voiceOk') : t('voiceMissing')}</span>
            </span>
            <button type="button" data-scan className="btn btn--secondary btn--sm" onClick={() => speak({ text: 'Hello, this is my voice.', lang: settings.lang })}>
              <Volume2 /> {t('testVoice')}
            </button>
          </div>
          <Toggle label={t('vibration')} hint={t('vibrationHint')} checked={settings.vibrationOn} onChange={(vibrationOn) => update({ vibrationOn })} />
          <Toggle label={t('timers')} hint={t('timersHint')} checked={settings.timersOn} onChange={(timersOn) => update({ timersOn })} />
        </Group>

        <Group title={t('access')}>
          <Segmented
            label={t('gridSize')}
            hint={t('gridSizeHint')}
            value={settings.gridColumns}
            options={([2, 3, 4, 5, 6] as const).map((v) => ({ value: v, label: String(v) }))}
            onChange={(gridColumns) => update({ gridColumns: gridColumns as Settings['gridColumns'] })}
          />
          <Segmented
            label={t('holdTime')}
            hint={t('holdTimeHint')}
            value={settings.holdMs}
            options={[0, 300, 600, 1000].map((ms) => ({ value: ms, label: ms ? secs(ms) : t('off') }))}
            onChange={(holdMs) => update({ holdMs })}
          />
          <Segmented
            label={t('repeatGuard')}
            hint={t('repeatGuardHint')}
            value={settings.repeatGuardMs}
            options={[0, 500, 1000, 2000].map((ms) => ({ value: ms, label: ms ? secs(ms) : t('off') }))}
            onChange={(repeatGuardMs) => update({ repeatGuardMs })}
          />
          <Segmented
            label={t('switchAccess')}
            hint={t('switchAccessHint')}
            value={settings.scanMode}
            options={[
              { value: 'off', label: t('scanOff') },
              { value: 'one-switch', label: t('scanOne') },
              { value: 'two-switch', label: t('scanTwo') },
            ]}
            onChange={(scanMode) => update({ scanMode })}
          />
          {settings.scanMode === 'one-switch' && (
            <Segmented
              label={t('scanSpeed')}
              value={settings.scanSpeedMs}
              options={[2500, 1500, 1000].map((ms) => ({ value: ms, label: secs(ms) }))}
              onChange={(scanSpeedMs) => update({ scanSpeedMs })}
            />
          )}
        </Group>

        <Group title={t('security')}>
          <PinSettings />
        </Group>

        <Group title={t('data')} hint={t('dataHint')}>
          <div className="grid-2">
            <button type="button" data-scan className="btn btn--secondary" onClick={() => void exportBackup()}>
              <Download /> {t('exportData')}
            </button>
            <button type="button" data-scan className="btn btn--secondary" onClick={() => fileInput.current?.click()}>
              <Upload /> {t('importData')}
            </button>
          </div>
          <input
            ref={fileInput}
            type="file"
            accept="application/json,.json"
            hidden
            onChange={async (e) => {
              const f = e.target.files?.[0];
              if (!f) return;
              try {
                await importBackup(f);
                location.reload();
              } catch (err) {
                alert((err as Error).message);
              }
            }}
          />
          <button type="button" data-scan className="btn btn--secondary" onClick={() => void exportTestLog()}>
            <FileSpreadsheet /> {t('testLog')}
          </button>
          <p className="field__hint">{t('testLogHint')}</p>
          <hr className="divider" />
          <button
            type="button"
            data-scan
            className="btn btn--danger-soft"
            onClick={async () => {
              if (!confirm(t('confirmReset'))) return;
              await resetAll();
              location.reload();
            }}
          >
            <RotateCcw /> {t('resetDemo')}
          </button>
        </Group>

        <Group title={t('about')}>
          <p>
            <strong>Assist</strong> · {t('version')} {__APP_VERSION__}
          </p>
          <p className="muted small">{t('demoNote')}</p>
          <p className="credit">{SYMBOL_CREDIT}</p>
          <button
            type="button"
            data-scan
            className="btn btn--ghost"
            onClick={() => {
              update({ onboarded: false });
              navigate('/welcome');
            }}
          >
            {t('showIntro')}
          </button>
        </Group>
      </main>
    </>
  );
}
