import { hasSymbol, symbolUrl } from '@/core/symbols';
import { useBlobUrl } from '../media';

export type PictSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';

interface Props {
  /** Symbol key from the shipped library. */
  symbol?: string;
  /** Own photo taken on the device; shown before the symbol. */
  photo?: Blob;
  /** Last-resort fallback for older custom content. */
  emoji?: string;
  size?: PictSize;
  className?: string;
}

/** A picture: own photo, then library symbol, then emoji. Always decorative; the label carries meaning. */
export function Pictogram({ symbol, photo, emoji, size = 'md', className = '' }: Props) {
  const photoUrl = useBlobUrl(photo);
  const src = photoUrl ?? (hasSymbol(symbol) ? symbolUrl(symbol) : undefined);
  return (
    <span className={`pict pict--${size} ${photoUrl ? 'pict--photo' : ''} ${className}`} aria-hidden="true">
      {src ? <img src={src} alt="" draggable={false} loading="lazy" /> : <span className="pict__emoji">{emoji ?? '⭐'}</span>}
    </span>
  );
}
