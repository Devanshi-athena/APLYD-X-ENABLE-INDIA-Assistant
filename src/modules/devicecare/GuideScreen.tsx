import { Navigate, useParams } from 'react-router';
import { Volume2 } from 'lucide-react';
import { useSettings } from '@/core/settings/SettingsContext';
import { speak } from '@/core/audio/speech';
import { TopBar } from '@/shared/ui/TopBar';
import { Pictogram } from '@/shared/ui/Pictogram';
import { dc } from './strings';
import { useDeviceContext } from './data/useDeviceContext';
import { WheelchairDiagram } from './components/WheelchairDiagram';
import { GuideInfo } from './components/Shared';

/** How-to-use topic: still-picture steps with text and audio (DC-07 equivalent format). */
export function GuideScreen() {
  const { L, settings } = useSettings();
  const { deviceId = '', topicId = '' } = useParams();
  const { device, guide } = useDeviceContext(deviceId);
  if (device === null) return <Navigate to="/devicecare" replace />;
  if (!device) return null;
  const topic = guide?.usage.find((u) => u.id === topicId);
  if (!guide || !topic) return <Navigate to={`/devicecare/device/${deviceId}`} replace />;

  return (
    <>
      <TopBar
        title={L(topic.title)}
        sub={device.name}
        back={`/devicecare/device/${deviceId}`}
        actions={
          <button type="button" data-scan className="icon-btn" aria-label={L(dc.hear)} onClick={() => speak({ text: topic.steps.map((s) => L(s.text)).join(' '), lang: settings.lang })}>
            <Volume2 />
          </button>
        }
      />
      <main className="page page--narrow">
        <ol className="stack dc-steps">
          {topic.steps.map((s, i) => (
            <li key={i} className="card dc-step">
              <span className="dc-step__pic">{s.part ? <WheelchairDiagram part={s.part} size="sm" /> : <Pictogram symbol={s.symbol ?? topic.symbol} size="md" />}</span>
              <div className="stack stack--sm grow">
                <span className="badge badge--accent" style={{ width: 'fit-content' }}>
                  {L(dc.step)} {i + 1}
                </span>
                <p className="dc-step__text">{L(s.text)}</p>
                <button type="button" data-scan className="btn btn--ghost btn--sm" style={{ alignSelf: 'flex-start' }} onClick={() => speak({ text: L(s.text), lang: settings.lang })}>
                  <Volume2 /> {L(dc.hear)}
                </button>
              </div>
            </li>
          ))}
        </ol>
        <GuideInfo guide={guide} />
      </main>
    </>
  );
}
