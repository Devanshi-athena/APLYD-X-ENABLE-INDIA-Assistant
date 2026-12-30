import { useRef, type ReactNode } from 'react';
import { useSettings } from '@/core/settings/SettingsContext';
import type { Settings } from '@/core/settings/types';
import { AppHeader } from '@/shared/components/AppHeader';
import { BigButton } from '@/shared/components/BigButton';
import { isMultilingual } from '@/config';
import { PinSettings } from '@/shared/components/PinSettings';
import { exportBackup, exportTestLog, importBackup, resetAll } from '@/data/backup';

function Choices<T extends string | number | boolean>({
  legend,
  value,
  options,
  onChange,
}: {
  legend: string;
  value: T;
  options: { value: T; label: ReactNode }[];
  onChange: (v: T) => void;
}) {
  return (
    <fieldset className="field">
      <legend>{legend}</legend>
      <div className="choice-row">
        {options.map((o) => (
          <button
            key={String(o.value)}
            type="button"
            data-scan
            className="choice"
            aria-pressed={o.value === value}
            onClick={() => onChange(o.value)}
          >
            {o.label}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

export function SettingsPage() {
  const { settings, update, t } = useSettings();
  const fileInput = useRef<HTMLInputElement>(null);
  const yesNo = [
    { value: true, label: `✓ ${t('on')}` },
    { value: false, label: t('off') },
  ];

  return (
    <>
      <AppHeader title={t('settings')} />
      <main className="page settings">
        {isMultilingual && (
          <Choices
            legend={t('language')}
            value={settings.lang}
            options={[
              { value: 'en', label: 'English' },
              { value: 'ta', label: 'தமிழ்' },
            ]}
            onChange={(lang) => update({ lang })}
          />
        )}
        <Choices
          legend={t('textSize')}
          value={settings.textScale}
          options={([1, 1.25, 1.5, 2] as const).map((v) => ({ value: v, label: `${v * 100}%` }))}
          onChange={(textScale) => update({ textScale: textScale as Settings['textScale'] })}
        />
        <Choices legend={t('highContrast')} value={settings.highContrast} options={yesNo} onChange={(highContrast) => update({ highContrast })} />
        <Choices legend={t('reduceMotion')} value={settings.reduceMotion} options={yesNo} onChange={(reduceMotion) => update({ reduceMotion })} />
        <Choices legend={t('sound')} value={settings.soundOn} options={yesNo} onChange={(soundOn) => update({ soundOn })} />
        <Choices legend={t('vibration')} value={settings.vibrationOn} options={yesNo} onChange={(vibrationOn) => update({ vibrationOn })} />
        <Choices legend={t('timers')} value={settings.timersOn} options={yesNo} onChange={(timersOn) => update({ timersOn })} />
        <Choices
          legend={t('gridSize')}
          value={settings.gridColumns}
          options={([2, 3, 4, 5, 6] as const).map((v) => ({ value: v, label: String(v) }))}
          onChange={(gridColumns) => update({ gridColumns: gridColumns as Settings['gridColumns'] })}
        />
        <Choices
          legend={t('holdTime')}
          value={settings.holdMs}
          options={[0, 300, 600, 1000].map((ms) => ({ value: ms, label: ms ? `${ms / 1000}s` : t('off') }))}
          onChange={(holdMs) => update({ holdMs })}
        />
        <Choices
          legend={t('repeatGuard')}
          value={settings.repeatGuardMs}
          options={[0, 500, 1000, 2000].map((ms) => ({ value: ms, label: ms ? `${ms / 1000}s` : t('off') }))}
          onChange={(repeatGuardMs) => update({ repeatGuardMs })}
        />
        <Choices
          legend={t('switchAccess')}
          value={settings.scanMode}
          options={[
            { value: 'off', label: t('scanOff') },
            { value: 'one-switch', label: t('scanOne') },
            { value: 'two-switch', label: t('scanTwo') },
          ]}
          onChange={(scanMode) => update({ scanMode })}
        />
        {settings.scanMode === 'one-switch' && (
          <Choices
            legend={t('scanSpeed')}
            value={settings.scanSpeedMs}
            options={[2500, 1500, 1000].map((ms) => ({ value: ms, label: `${ms / 1000}s` }))}
            onChange={(scanSpeedMs) => update({ scanSpeedMs })}
          />
        )}

        <PinSettings />

        <fieldset className="field">
          <legend>{t('backup')}</legend>
          <div className="choice-row">
            <BigButton variant="secondary" icon="💾" onClick={() => void exportBackup()}>
              {t('exportData')}
            </BigButton>
            <BigButton variant="secondary" icon="📂" onClick={() => fileInput.current?.click()}>
              {t('importData')}
            </BigButton>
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
            <BigButton variant="secondary" icon="📊" onClick={() => void exportTestLog()}>
              {t('testLog')}
            </BigButton>
            <BigButton
              variant="danger"
              icon="↺"
              onClick={async () => {
                if (!confirm(t('confirmReset'))) return;
                await resetAll();
                location.reload();
              }}
            >
              {t('resetDemo')}
            </BigButton>
          </div>
        </fieldset>
      </main>
    </>
  );
}
