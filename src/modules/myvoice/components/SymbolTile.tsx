import { useSettings } from '@/core/settings/SettingsContext';
import { useBlobUrl } from '@/shared/media';
import { useTapGuard } from '@/shared/useTapGuard';
import type { AacSymbol } from '../types';

export function SymbolVisual({ symbol, photo, size = 'md' }: { symbol: AacSymbol; photo?: Blob; size?: 'sm' | 'md' }) {
  const photoUrl = useBlobUrl(photo);
  const src = photoUrl ?? (symbol.image ? `./symbols/${symbol.image}` : undefined);
  return (
    <span className={`sym-visual sym-visual--${size}`} aria-hidden="true">
      {src ? <img src={src} alt="" draggable={false} /> : <span className="sym-emoji">{symbol.emoji ?? '⭐'}</span>}
    </span>
  );
}

interface Props {
  symbol: AacSymbol;
  photo?: Blob;
  onSelect: () => void;
  variant?: 'symbol' | 'category' | 'urgent' | 'core' | 'action';
}

/** A selectable picture with its label (picture + text together, never colour alone). */
export function SymbolTile({ symbol, photo, onSelect, variant = 'symbol' }: Props) {
  const { L } = useSettings();
  const guard = useTapGuard(onSelect);
  return (
    <button type="button" data-scan className={`sym sym--${variant}`} {...guard}>
      <SymbolVisual symbol={symbol} photo={photo} />
      <span className="sym-label">{L(symbol.label)}</span>
    </button>
  );
}
