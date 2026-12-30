import { useEffect, useState } from 'react';
import { Link, Navigate, useNavigate, useParams, useSearchParams } from 'react-router';
import { Check, CircleHelp, ClipboardCheck, Volume2, X } from 'lucide-react';
import { useSettings } from '@/core/settings/SettingsContext';
import { speak } from '@/core/audio/speech';
import { platform } from '@/core/platform';
import { db, logEvent } from '@/data/db';
import { Pictogram } from '@/shared/ui/Pictogram';
import { useTapGuard } from '@/shared/useTapGuard';
import { dc } from './strings';
import { needsHelp } from './logic';
import { newRecord, saveCheck } from './data/repo';
import { useDeviceContext } from './data/useDeviceContext';
import { WheelchairDiagram } from './components/WheelchairDiagram';
import { GuideInfo } from './components/Shared';
import { MissingGuide } from './components/MissingGuide';
import type { CareRecord, CheckAnswer } from './types';

/**
 * Daily care check, one check per screen (scenario 1). Every answer is saved
 * at once; "Not OK" and "Not sure" go straight to Get help (DC-03).
 */
export function CheckScreen() {
  const { L, settings } = useSettings();
  const pid = settings.activeProfileId;
  const navigate = useNavigate();
  const { deviceId = '' } = useParams();
  const [params] = useSearchParams();
  const { device, guide, guideState } = useDeviceContext(deviceId);
  const [record, setRecord] = useState<CareRecord | null>(null);
  const [index, setIndex] = useState<number | null>(params.get('step') ? Number(params.get('step')) : null);

  // Resume a check interrupted by Get help.
  useEffect(() => {
    const rid = Number(params.get('record'));
    if (rid) void db.careHistory.get(rid).then((r) => r && setRecord(r));
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  if (device === null) return <Navigate to="/devicecare" replace />;
  if (!device) return null;

  const close = (
    <button type="button" data-scan className="btn btn--secondary btn--sm" onClick={() => navigate(`/devicecare/device/${device.id}`)}>
      <X /> {L(dc.close)}
    </button>
  );

  if (!guide)
    return (
      <div className="dc-immersive">
        <header className="md-immersive__bar dc-bar">
          <h1 className="grow h3">{L(dc.dailyCheck)}</h1>
          {close}
        </header>
        <main className="page page--narrow">
          <MissingGuide typeId={device.typeId} state={guideState ?? 'none'} make={device.make} />
          <Link to={`/devicecare/services?device=${device.id}`} className="btn btn--primary">
            {L(dc.services)}
          </Link>
        </main>
      </div>
    );

  const checks = guide.dailyChecks;
  const finished = index !== null && index >= checks.length;

  const answer = async (a: CheckAnswer) => {
    const base = record ?? newRecord(pid, device.id, guide.meta.version);
    const next: CareRecord = { ...base, answers: { ...base.answers, [checks[index!].id]: a }, complete: index! >= checks.length - 1, at: Date.now() };
    const id = await saveCheck(next);
    const saved = { ...next, id };
    setRecord(saved);
    if (settings.vibrationOn) platform.vibrate(30);
    logEvent({ profileId: pid, module: 'devicecare', event: 'check-answer', data: { check: checks[index!].id, answer: a } });
    if (needsHelp(a)) {
      navigate(`/devicecare/help/${device.id}?flag=${checks[index!].flagId}&record=${id}&step=${index! + 1}`);
      return;
    }
    setIndex(index! + 1);
  };

  return (
    <div className="dc-immersive">
      <header className="md-immersive__bar dc-bar">
        <ClipboardCheck aria-hidden="true" className="dc-bar__icon" />
        <h1 className="grow h3">
          {L(dc.dailyCheck)} · {device.name}
        </h1>
        {close}
      </header>

      {index === null ? (
        <main className="dc-flow">
          <WheelchairDiagram size="lg" />
          <div className="stack center">
            <h2 className="h1">{L(dc.dailyCheck)}</h2>
            <p className="lead">{L(dc.checkIntro)}</p>
            <p className="muted">{L(dc.checkHelper)}</p>
          </div>
          <button type="button" data-scan className="btn btn--primary btn--xl btn--block" onClick={() => setIndex(0)}>
            {L(dc.startCheck)}
          </button>
          <GuideInfo guide={guide} />
        </main>
      ) : finished ? (
        <Summary record={record} onDone={() => navigate(`/devicecare/device/${device.id}`)} />
      ) : (
        <CheckStep
          key={checks[index].id}
          n={index}
          total={checks.length}
          title={L(checks[index].title)}
          howTo={L(checks[index].howTo)}
          ok={L(checks[index].ok)}
          part={checks[index].part}
          onAnswer={answer}
        />
      )}
    </div>
  );
}

function CheckStep({
  n,
  total,
  title,
  howTo,
  ok,
  part,
  onAnswer,
}: {
  n: number;
  total: number;
  title: string;
  howTo: string;
  ok: string;
  part: Parameters<typeof WheelchairDiagram>[0]['part'];
  onAnswer: (a: CheckAnswer) => void;
}) {
  const { L, settings } = useSettings();
  const say = () => speak({ text: `${title}. ${howTo} ${ok}`, lang: settings.lang });
  useEffect(() => {
    if (settings.soundOn) void say();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const okGuard = useTapGuard(() => onAnswer('ok'));
  const notOkGuard = useTapGuard(() => onAnswer('not-ok'));
  const unsureGuard = useTapGuard(() => onAnswer('not-sure'));

  return (
    <main className="dc-flow">
      <div className="md-player__progress">
        <span className="md-player__count">
          {L(dc.checkOf)} {n + 1} {L(dc.of)} {total}
        </span>
        <ol className="segments" aria-hidden="true">
          {Array.from({ length: total }, (_, i) => (
            <li key={i} className={i < n ? 'is-done' : i === n ? 'is-current' : ''} />
          ))}
        </ol>
      </div>
      <div className="dc-diagram">
        <WheelchairDiagram part={part} size="lg" />
      </div>
      <div className="stack stack--sm" aria-live="polite">
        <h2 className="h1">{title}</h2>
        <p className="lead">{howTo}</p>
        <p className="dc-okline">
          <Check aria-hidden="true" /> {ok}
        </p>
        <button type="button" data-scan className="btn btn--soft" style={{ alignSelf: 'flex-start' }} onClick={() => void say()}>
          <Volume2 /> {L(dc.hear)}
        </button>
      </div>
      <div className="dc-answers">
        <button type="button" data-scan className="dc-answer dc-answer--ok" {...okGuard}>
          <Check /> {L(dc.ok)}
        </button>
        <button type="button" data-scan className="dc-answer dc-answer--bad" {...notOkGuard}>
          <X /> {L(dc.notOk)}
        </button>
        <button type="button" data-scan className="dc-answer dc-answer--unsure" {...unsureGuard}>
          <CircleHelp /> {L(dc.notSure)}
        </button>
      </div>
    </main>
  );
}

function Summary({ record, onDone }: { record: CareRecord | null; onDone: () => void }) {
  const { L } = useSettings();
  const problems = record ? Object.values(record.answers).filter(needsHelp).length : 0;
  return (
    <main className="dc-flow center" style={{ alignItems: 'center' }}>
      <Pictogram symbol={problems ? 'clipboard' : 'good'} size="xl" />
      <h2 className="h1">{problems ? L(dc.checkedProblems) : L(dc.allGood)}</h2>
      {!problems && <p className="lead">{L(dc.allGoodBody)}</p>}
      <p className="muted">{L(dc.checkSaved)}</p>
      <button type="button" data-scan className="btn btn--primary btn--lg btn--block" onClick={onDone}>
        {L(dc.done)}
      </button>
    </main>
  );
}
