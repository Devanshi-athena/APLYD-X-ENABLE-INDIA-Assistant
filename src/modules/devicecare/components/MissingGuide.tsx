import { useEffect } from 'react';
import { useSettings } from '@/core/settings/SettingsContext';
import { Banner } from '@/shared/ui/Controls';
import type { GuideState } from '../content';
import { logContentGap } from '../data/repo';
import { dc } from '../strings';

/**
 * No approved guide for this device (DC-09) or the guide expired (DC-11).
 * Says so plainly, never shows another device's guide, and logs the gap.
 */
export function MissingGuide({ typeId, state, make }: { typeId: string; state: GuideState; make?: string }) {
  const { L, settings } = useSettings();
  useEffect(() => {
    void logContentGap(settings.activeProfileId, typeId, make, state);
  }, [typeId, state]); // eslint-disable-line react-hooks/exhaustive-deps
  const expired = state === 'expired' || state === 'withdrawn';
  return (
    <section className="stack">
      <Banner tone="warning" title={L(expired ? dc.expiredTitle : dc.noGuideTitle)}>
        {L(expired ? dc.expiredBody : dc.noGuideBody)}
      </Banner>
      <div className="card">
        <h3 className="h3">{L(dc.meanwhile)}</h3>
        <ul className="dc-bullets">
          <li>{L(dc.meanwhile1)}</li>
          <li>{L(dc.meanwhile2)}</li>
        </ul>
      </div>
    </section>
  );
}
