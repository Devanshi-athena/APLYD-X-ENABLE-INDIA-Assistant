import { useRef } from 'react';
import { useSettings } from '@/core/settings/SettingsContext';
import { downscaleImage, useBlobUrl } from '../media';

/** Take or choose a photo; stored small on the device. */
export function PhotoPicker({ value, onChange }: { value?: Blob; onChange: (b: Blob | undefined) => void }) {
  const { t } = useSettings();
  const input = useRef<HTMLInputElement>(null);
  const url = useBlobUrl(value);
  return (
    <div className="choice-row">
      {url && <img className="photo-preview" src={url} alt="" />}
      <button type="button" data-scan className="bar-btn" onClick={() => input.current?.click()}>
        📷 {t('addPhoto')}
      </button>
      {value && (
        <button type="button" data-scan className="bar-btn" onClick={() => onChange(undefined)}>
          ✕ {t('removePhoto')}
        </button>
      )}
      <input
        ref={input}
        type="file"
        accept="image/*"
        hidden
        onChange={async (e) => {
          const f = e.target.files?.[0];
          if (f) onChange(await downscaleImage(f));
          e.target.value = '';
        }}
      />
    </div>
  );
}
