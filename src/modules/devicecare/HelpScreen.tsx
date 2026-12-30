import { useEffect, useRef, useState } from 'react';
import { Navigate, useNavigate, useParams, useSearchParams } from 'react-router';
import { AlertTriangle, ArrowRight, Ban, Check, PhoneCall, ShieldAlert, Wrench, X } from 'lucide-react';
import { useSettings } from '@/core/settings/SettingsContext';
import { speak } from '@/core/audio/speech';
import { db } from '@/data/db';
import { Banner } from '@/shared/ui/Controls';
import { Pictogram } from '@/shared/ui/Pictogram';
import { dc } from './strings';
import { EMERGENCY_PHONE, servicesFor } from './content';
import { faultSummary, findFlag } from './logic';
import { openCase, useRecords } from './data/repo';
import { useDeviceContext } from './data/useDeviceContext';
import { WheelchairDiagram } from './components/WheelchairDiagram';
import { GuideInfo, ServiceCard } from './components/Shared';
import type { HelpCase, RedFlag } from './types';

type Phase = 'danger' | 'emergency' | 'pick' | 'advice';

/** A generic, safe fallback when there is no approved guide for the device. */
const GENERIC_FLAG: RedFlag = {
  id: 'other',
  label: { en: 'Problem with my device' },
  symbol: 'warning',
  stopUsing: false,
  advice: [{ en: 'If something seems unsafe, stop using that part.' }, { en: 'Ask a qualified person to check the device.' }],
};

/**
 * Get help (scenario 2, flows 1 and C): emergency first, then approved
 * interim advice and contacts before anything else (DC-04). Never repair
 * steps. "Not sure" is treated like "Not OK".
 */
export function HelpScreen() {
  const { L, settings } = useSettings();
  const pid = settings.activeProfileId;
  const navigate = useNavigate();
  const { deviceId = '' } = useParams();
  const [params] = useSearchParams();
  const { device, type, guide } = useDeviceContext(deviceId);
  const records = useRecords(deviceId);
  const fromCheck = params.get('record');
  const [phase, setPhase] = useState<Phase>('danger');
  const [injured, setInjured] = useState(false);
  const [flagId, setFlagId] = useState<string | null>(params.get('flag'));
  const [helpCase, setHelpCase] = useState<HelpCase | null>(null);
  const [note, setNote] = useState('');
  const opening = useRef(false);

  const flag = findFlag(guide, flagId) ?? (guide ? undefined : GENERIC_FLAG);

  // Save the problem as soon as the advice is shown, so follow-up never depends on the user remembering.
  useEffect(() => {
    if (phase !== 'advice' || helpCase || opening.current || !device) return;
    opening.current = true;
    const c = { profileId: pid, deviceId: device.id, flagId: flag?.id ?? null, injured };
    void openCase(c).then((id) => setHelpCase({ ...c, id, status: 'open', createdAt: Date.now() }));
  }, [phase]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (phase === 'advice' && flag && settings.soundOn) void speak({ text: `${L(flag.label)}. ${flag.advice.map(L).join(' ')} ${L(dc.doNotRepair)}`, lang: settings.lang });
  }, [phase]); // eslint-disable-line react-hooks/exhaustive-deps

  if (device === null) return <Navigate to="/devicecare" replace />;
  if (!device || !type) return null;

  const back = () => (fromCheck ? navigate(`/devicecare/check/${device.id}?record=${fromCheck}&step=${params.get('step')}`) : navigate(`/devicecare/device/${device.id}`));
  const afterSafety = () => setPhase(flagId || !guide ? 'advice' : 'pick');
  const report = faultSummary({ device, typeName: L(type.name), flag, helpCase: helpCase ? { ...helpCase, note } : undefined, lastCheck: records?.[0], guide });

  return (
    <div className={`dc-immersive ${phase === 'emergency' ? 'dc-immersive--danger' : ''}`}>
      <header className="md-immersive__bar dc-bar">
        <ShieldAlert aria-hidden="true" className="dc-bar__icon dc-bar__icon--danger" />
        <h1 className="grow h3">
          {L(dc.getHelp)} · {device.name}
        </h1>
        <button type="button" data-scan className="btn btn--secondary btn--sm" onClick={() => navigate(`/devicecare/device/${device.id}`)}>
          <X /> {L(dc.close)}
        </button>
      </header>

      {phase === 'danger' && (
        <main className="dc-flow">
          <Pictogram symbol="fall" size="xl" />
          <h2 className="h1 center">{L(dc.dangerQ)}</h2>
          <div className="stack">
            <button
              type="button"
              data-scan
              className="btn btn--danger btn--xl btn--block"
              onClick={() => {
                setInjured(true);
                setPhase('emergency');
              }}
            >
              <AlertTriangle /> {L(dc.yesHurt)}
            </button>
            <button type="button" data-scan className="btn btn--secondary btn--xl btn--block" onClick={afterSafety}>
              <Check /> {L(dc.noSafe)}
            </button>
          </div>
        </main>
      )}

      {phase === 'emergency' && (
        <main className="dc-flow center" style={{ alignItems: 'center' }}>
          <Pictogram symbol="ambulance" size="xl" />
          <h2 className="h1">{L(dc.emergencyTitle)}</h2>
          <p className="lead">{guide ? L(guide.emergency.text) : 'If you have fallen, are hurt or are in danger, call for help first.'}</p>
          <a href={`tel:${guide?.emergency.phone ?? EMERGENCY_PHONE}`} data-scan className="btn btn--danger btn--xl btn--block">
            <PhoneCall /> {L(dc.callEmergency)} {guide?.emergency.phone ?? EMERGENCY_PHONE}
          </a>
          <p className="muted">{L(dc.thenService)}</p>
          <button type="button" data-scan className="btn btn--secondary btn--lg btn--block" onClick={afterSafety}>
            {L(dc.contactService)} <ArrowRight />
          </button>
        </main>
      )}

      {phase === 'pick' && guide && (
        <main className="dc-flow">
          <h2 className="h1">{L(dc.whatProblem)}</h2>
          <ul className="list">
            {guide.redFlags.map((f) => (
              <li key={f.id}>
                <button
                  type="button"
                  data-scan
                  className="list__item"
                  onClick={() => {
                    setFlagId(f.id);
                    setPhase('advice');
                  }}
                >
                  <Pictogram symbol={f.symbol} size="sm" />
                  <span className="list__body list__title">{L(f.label)}</span>
                  <ArrowRight className="list__chev" aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
        </main>
      )}

      {phase === 'advice' && flag && (
        <main className="dc-flow dc-flow--scroll">
          <section className="card card--danger stack">
            <div className="card__head">
              {flag.part ? (
                <span className="dc-advice__pic">
                  <WheelchairDiagram part={flag.part} size="sm" />
                </span>
              ) : (
                <Pictogram symbol={flag.symbol} size="md" />
              )}
              <h2 className="h2 grow">{L(flag.label)}</h2>
            </div>
            {flag.stopUsing && (
              <p className="dc-stop">
                <Ban aria-hidden="true" /> {L(dc.stopUsing)}
              </p>
            )}
            <h3 className="h3">{L(dc.staySafe)}</h3>
            <ul className="dc-bullets">
              {flag.advice.map((a, i) => (
                <li key={i}>{L(a)}</li>
              ))}
            </ul>
            <p className="dc-norepair">
              <Wrench aria-hidden="true" /> {L(dc.doNotRepair)}
            </p>
          </section>

          <section className="section">
            <h2 className="section__title">{L(dc.whoToContact)}</h2>
            {servicesFor(device.typeId).map((s) => (
              <ServiceCard key={s.id} s={s} report={report} />
            ))}
          </section>

          <label className="field">
            <span className="field__label">{L(dc.addNote)}</span>
            <textarea
              className="input"
              value={note}
              placeholder={L(dc.notePlaceholder)}
              onChange={(e) => setNote(e.target.value)}
              onBlur={() => helpCase?.id && db.helpCases.update(helpCase.id, { note: note.trim() || undefined })}
            />
          </label>

          {helpCase && (
            <Banner tone="success" role="status">
              {L(dc.problemSaved)}
            </Banner>
          )}
          <button type="button" data-scan className="btn btn--primary btn--lg btn--block" onClick={back}>
            {fromCheck ? L(dc.continueCheck) : L(dc.done)}
          </button>
          {guide && <GuideInfo guide={guide} />}
        </main>
      )}
    </div>
  );
}
