import { Link } from 'react-router';
import './myvoice.css';
import { ArrowRight } from 'lucide-react';
import { useSettings } from '@/core/settings/SettingsContext';
import { logEvent } from '@/data/db';
import { useTapGuard } from '@/shared/useTapGuard';
import { uid } from '@/shared/media';
import { demoBoard } from './data/board';
import { speakSentence } from './speakSentence';
import { SymbolVisual } from './components/SymbolTile';
import type { AacSymbol } from './types';

function Quick({ symbol }: { symbol: AacSymbol }) {
  const { L, settings } = useSettings();
  const guard = useTapGuard(() => {
    void speakSentence([{ uid: uid(), symbol }], settings.lang);
    logEvent({ profileId: settings.activeProfileId, module: 'myvoice', event: 'urgent-home', data: { id: symbol.id } });
  });
  return (
    <button type="button" data-scan className="quick-talk__btn" {...guard}>
      <SymbolVisual symbol={symbol} size="sm" />
      {L(symbol.label)}
    </button>
  );
}

/** Home: the four urgent messages, spoken with one tap. */
export default function MyVoiceHomeCard() {
  const { t } = useSettings();
  return (
    <section className="card" aria-labelledby="qt-title">
      <div className="row row--between">
        <div>
          <h2 id="qt-title" className="card__title">
            {t('quickTalk')}
          </h2>
          <p className="muted small">{t('quickTalkHint')}</p>
        </div>
        <Link to="/myvoice" data-scan className="btn btn--soft btn--sm">
          {t('openMyVoice')} <ArrowRight />
        </Link>
      </div>
      <div className="quick-talk">
        {demoBoard.urgentIds.map((id) => (
          <Quick key={id} symbol={demoBoard.symbols[id]} />
        ))}
      </div>
    </section>
  );
}
