import { useSettings } from '@/core/settings/SettingsContext';
import { useTapGuard } from '@/shared/useTapGuard';
import { Pictogram, type PictSize } from '@/shared/ui/Pictogram';
import type { AacSymbol } from '../types';

export function SymbolVisual({ symbol, photo, size = 'md' }: { symbol: AacSymbol; photo?: Blob; size?: PictSize }) {
  return <Pictogram symbol={symbol.symbol} photo={photo} emoji={symbol.emoji} size={size} />;
}

interface Props {
  symbol: AacSymbol;
  photo?: Blob;
  onSelect: () => void;
  variant?: 'word' | 'core' | 'urgent' | 'action';
}

/** A selectable picture with its label. Colour shows the word type; the label always carries the meaning. */
export function SymbolTile({ symbol, photo, onSelect, variant = 'word' }: Props) {
  const { L } = useSettings();
  const guard = useTapGuard(onSelect);
  return (
    <button type="button" data-scan className={`tile tile--${variant} kind--${symbol.kind ?? 'thing'}`} {...guard}>
      <SymbolVisual symbol={symbol} photo={photo} />
      <span className="tile__label">{L(symbol.label)}</span>
    </button>
  );
}
