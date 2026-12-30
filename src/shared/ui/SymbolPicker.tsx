import { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { useSettings } from '@/core/settings/SettingsContext';
import { ALL_SYMBOLS, symbolName } from '@/core/symbols';
import { Pictogram } from './Pictogram';
import { Sheet } from './Sheet';

/** Searchable grid of every shipped symbol. Used by the word, routine and device editors. */
export function SymbolPicker({ initialQuery = '', onPick, onClose }: { initialQuery?: string; onPick: (key: string) => void; onClose: () => void }) {
  const { t } = useSettings();
  const [q, setQ] = useState(initialQuery.toLowerCase());
  const list = useMemo(() => {
    const words = q.trim().toLowerCase().split(/\s+/).filter(Boolean);
    if (!words.length) return ALL_SYMBOLS;
    const hits = ALL_SYMBOLS.filter((k) => words.some((w) => symbolName(k).includes(w)));
    return hits.length ? hits : [];
  }, [q]);

  return (
    <Sheet title={t('choosePicture')} onClose={onClose} wide>
      <label className="field">
        <span className="sr-only">{t('searchPictures')}</span>
        <span className="row row--nowrap">
          <Search aria-hidden="true" className="muted" />
          <input className="input" value={q} placeholder={t('searchPictures')} onChange={(e) => setQ(e.target.value)} autoComplete="off" />
        </span>
      </label>
      {list.length === 0 ? (
        <p className="muted">{t('noPictures')}</p>
      ) : (
        <div className="picker-grid">
          {list.map((k) => (
            <button key={k} type="button" data-scan className="picker-grid__item" onClick={() => onPick(k)}>
              <Pictogram symbol={k} size="md" />
              <span>{symbolName(k)}</span>
            </button>
          ))}
        </div>
      )}
    </Sheet>
  );
}
