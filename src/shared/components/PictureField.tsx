import { useRef, useState } from 'react';
import { Camera, Image as ImageIcon, X } from 'lucide-react';
import { useSettings } from '@/core/settings/SettingsContext';
import { downscaleImage } from '../media';
import { Pictogram } from '../ui/Pictogram';
import { SymbolPicker } from '../ui/SymbolPicker';

/**
 * Choose a picture for a word, step or device: a symbol from the library,
 * or an own photo (stored small on the device). A photo wins over a symbol.
 */
export function PictureField({
  symbol,
  photo,
  emoji,
  hint,
  onChange,
}: {
  symbol?: string;
  photo?: Blob;
  emoji?: string;
  /** Pre-fills the picture search (e.g. the word being added). */
  hint?: string;
  onChange: (v: { symbol?: string; photo?: Blob }) => void;
}) {
  const { t } = useSettings();
  const input = useRef<HTMLInputElement>(null);
  const [picking, setPicking] = useState(false);
  return (
    <div className="media-field">
      <span className="media-field__preview">
        <Pictogram symbol={symbol} photo={photo} emoji={emoji ?? (symbol || photo ? undefined : '＋')} size="md" />
      </span>
      <div className="row">
        <button type="button" data-scan className="btn btn--secondary btn--sm" onClick={() => setPicking(true)}>
          <ImageIcon /> {t('choosePicture')}
        </button>
        <button type="button" data-scan className="btn btn--secondary btn--sm" onClick={() => input.current?.click()}>
          <Camera /> {t('addPhoto')}
        </button>
        {photo && (
          <button type="button" data-scan className="btn btn--ghost btn--sm" onClick={() => onChange({ symbol, photo: undefined })}>
            <X /> {t('removePhoto')}
          </button>
        )}
      </div>
      <input
        ref={input}
        type="file"
        accept="image/*"
        capture="environment"
        hidden
        onChange={async (e) => {
          const f = e.target.files?.[0];
          if (f) onChange({ symbol, photo: await downscaleImage(f) });
          e.target.value = '';
        }}
      />
      {picking && (
        <SymbolPicker
          initialQuery={hint}
          onClose={() => setPicking(false)}
          onPick={(key) => {
            onChange({ symbol: key, photo: undefined });
            setPicking(false);
          }}
        />
      )}
    </div>
  );
}
