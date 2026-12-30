import { useState } from 'react';
import { useNavigate } from 'react-router';
import { ArrowRight, HandHeart, User } from 'lucide-react';
import { useSettings } from '@/core/settings/SettingsContext';
import type { Settings } from '@/core/settings/types';
import { renameProfile, useProfile } from '@/data/profile';
import { Pictogram } from '@/shared/ui/Pictogram';
import { Segmented, Toggle } from '@/shared/ui/Controls';

const STEPS = 3;

/** First run: what the app is, who uses it, and comfort settings. Can be skipped. */
export function OnboardingPage() {
  const { t, settings, update } = useSettings();
  const navigate = useNavigate();
  const profile = useProfile(settings.activeProfileId);
  const [step, setStep] = useState(0);
  const [who, setWho] = useState<'self' | 'helper'>('self');
  const [name, setName] = useState('');

  const finish = async () => {
    if (name.trim()) await renameProfile(settings.activeProfileId, name);
    update({ onboarded: true });
    navigate('/', { replace: true });
  };

  return (
    <main className="onboard">
      <div className="row row--between">
        <div className="dots" aria-hidden="true">
          {Array.from({ length: STEPS }, (_, i) => (
            <span key={i} className={i === step ? 'is-on' : ''} />
          ))}
        </div>
        <button type="button" data-scan className="btn btn--ghost btn--sm" onClick={finish}>
          {t('skipSetup')}
        </button>
      </div>

      {step === 0 && (
        <section className="onboard__body center">
          <div className="onboard__hero" aria-hidden="true">
            <Pictogram symbol="hello" />
            <Pictogram symbol="brush-teeth" />
            <Pictogram symbol="wheelchair" />
          </div>
          <h1 className="h1">{t('welcomeTitle')}</h1>
          <p className="lead">{t('welcomeBody')}</p>
          <p className="banner banner--warning small">{t('demoNote')}</p>
        </section>
      )}

      {step === 1 && (
        <section className="onboard__body">
          <h1 className="h1">{t('whoTitle')}</h1>
          <div className="stack">
            <button type="button" data-scan className="option-card" aria-pressed={who === 'self'} onClick={() => setWho('self')}>
              <span className="list__icon" aria-hidden="true">
                <User />
              </span>
              <span className="h3">{t('whoSelf')}</span>
            </button>
            <button type="button" data-scan className="option-card" aria-pressed={who === 'helper'} onClick={() => setWho('helper')}>
              <span className="list__icon" aria-hidden="true">
                <HandHeart />
              </span>
              <span className="h3">{t('whoHelper')}</span>
            </button>
          </div>
          <label className="field">
            <span className="field__label">{t('nameLabel')}</span>
            <input
              className="input"
              value={name}
              placeholder={profile?.name && profile.name !== 'Demo user' ? profile.name : t('namePlaceholder')}
              onChange={(e) => setName(e.target.value)}
              autoComplete="off"
            />
          </label>
        </section>
      )}

      {step === 2 && (
        <section className="onboard__body">
          <div>
            <h1 className="h1">{t('comfortTitle')}</h1>
            <p className="muted">{t('comfortBody')}</p>
          </div>
          <div className="card stack">
            <Segmented
              label={t('textSize')}
              value={settings.textScale}
              options={([1, 1.25, 1.5, 2] as const).map((v) => ({ value: v, label: `${v * 100}%` }))}
              onChange={(textScale) => update({ textScale: textScale as Settings['textScale'] })}
            />
            <p className="size-preview">{t('textPreview')}</p>
            <hr className="divider" />
            <Toggle label={t('sound')} hint={t('soundHint')} checked={settings.soundOn} onChange={(soundOn) => update({ soundOn })} />
            <Toggle label={t('highContrast')} hint={t('highContrastHint')} checked={settings.highContrast} onChange={(highContrast) => update({ highContrast })} />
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
          </div>
          <p className="muted small">{t('readyBody')}</p>
        </section>
      )}

      <div className="row">
        {step > 0 && (
          <button type="button" data-scan className="btn btn--secondary btn--lg" onClick={() => setStep(step - 1)}>
            {t('back')}
          </button>
        )}
        {step < STEPS - 1 ? (
          <button type="button" data-scan className="btn btn--primary btn--lg grow" onClick={() => setStep(step + 1)}>
            {step === 0 ? t('getStarted') : t('next')} <ArrowRight />
          </button>
        ) : (
          <button type="button" data-scan className="btn btn--primary btn--lg grow" onClick={finish}>
            {t('startUsing')}
          </button>
        )}
      </div>
    </main>
  );
}
