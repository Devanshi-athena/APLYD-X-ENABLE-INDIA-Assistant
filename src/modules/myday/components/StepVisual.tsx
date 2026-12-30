import { useBlobUrl } from '@/shared/media';

/** Picture for a step or routine: own photo, then symbol image, then emoji. */
export function StepVisual({ photo, image, emoji, size = 'lg' }: { photo?: Blob; image?: string; emoji?: string; size?: 'sm' | 'md' | 'lg' }) {
  const url = useBlobUrl(photo);
  const src = url ?? (image ? `./symbols/${image}` : undefined);
  return (
    <span className={`md-visual md-visual--${size}`} aria-hidden="true">
      {src ? <img src={src} alt="" draggable={false} /> : <span className="md-emoji">{emoji ?? '⭐'}</span>}
    </span>
  );
}
